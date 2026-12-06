import { useCallback, useEffect, useRef, useState } from 'react'
import { validate } from '../utils/validators'

/**
 * Tiny form state manager: client-side validation with the same rules the
 * backend applies, plus mapping of server field errors back onto inputs.
 */
export function useForm(initialValues, schema = {}) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const schemaRef = useRef(schema)
  useEffect(() => {
    schemaRef.current = schema
  })

  const setField = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => (e[name] ? { ...e, [name]: null } : e))
  }, [])

  const bind = useCallback(
    (name) => ({
      name,
      value: values[name] ?? '',
      error: errors[name],
      onChange: (e) => setField(name, e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e),
    }),
    [values, errors, setField],
  )

  const handleSubmit = useCallback(
    (onValid) => async (event) => {
      event?.preventDefault?.()
      setFormError(null)
      const clientErrors = validate(values, schemaRef.current)
      if (Object.keys(clientErrors).length) {
        setErrors(clientErrors)
        const first = Object.keys(clientErrors)[0]
        window.requestAnimationFrame(() => document.querySelector(`[name="${first}"]`)?.focus())
        return
      }
      setSubmitting(true)
      try {
        await onValid(values)
      } catch (error) {
        const fieldErrors = error?.fieldErrors || {}
        if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
        const mapped = Object.keys(fieldErrors).some((k) => k in values)
        setFormError(mapped && error.message === 'Please correct the highlighted fields.' ? null : error?.message || 'Something went wrong.')
      } finally {
        setSubmitting(false)
      }
    },
    [values],
  )

  const reset = useCallback((next = initialValues) => {
    setValues(next)
    setErrors({})
    setFormError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { values, setValues, errors, setErrors, formError, setFormError, submitting, setField, bind, handleSubmit, reset }
}
