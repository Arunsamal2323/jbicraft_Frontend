import { forwardRef, useId, useState } from 'react'
import { ChevronDown, Eye, EyeOff } from 'lucide-react'

const inputBase =
  'block w-full rounded-lg border bg-white px-3.5 text-sm text-ink-800 placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500'

function stateClasses(error) {
  return error
    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
    : 'border-stone-300 hover:border-stone-400 focus:border-brand-500 focus:ring-brand-100'
}

export function Field({ id, label, error, hint, required, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700">
          {label}
          {required && <span className="ml-0.5 text-brand-600" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-stone-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export const TextField = forwardRef(function TextField(
  { label, error, hint, required, className, inputClassName = '', prefix, ...props },
  ref,
) {
  const autoId = useId()
  const id = props.id || autoId
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-stone-500">{prefix}</span>}
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          aria-required={required || undefined}
          className={`${inputBase} h-11 ${stateClasses(error)} ${prefix ? 'pl-12' : ''} ${inputClassName}`}
          {...props}
        />
      </div>
    </Field>
  )
})

export function PasswordField({ label = 'Password', ...props }) {
  const [visible, setVisible] = useState(false)
  const autoId = useId()
  const id = props.id || autoId
  return (
    <Field id={id} label={label} error={props.error} hint={props.hint} required={props.required} className={props.className}>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(props.error) || undefined}
          aria-describedby={props.error ? `${id}-error` : props.hint ? `${id}-hint` : undefined}
          className={`${inputBase} h-11 pr-11 ${stateClasses(props.error)}`}
          name={props.name}
          value={props.value}
          onChange={props.onChange}
          autoComplete={props.autoComplete}
          placeholder={props.placeholder}
          disabled={props.disabled}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-stone-400 hover:text-stone-700"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </Field>
  )
}

export function SelectField({ label, error, hint, required, options, placeholder, className, ...props }) {
  const autoId = useId()
  const id = props.id || autoId
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={Boolean(error) || undefined}
          className={`${inputBase} h-11 appearance-none pr-10 ${stateClasses(error)}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value ?? o} value={o.value ?? o}>
              {o.label ?? o}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
      </div>
    </Field>
  )
}

export function TextArea({ label, error, hint, required, className, rows = 4, ...props }) {
  const autoId = useId()
  const id = props.id || autoId
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error) || undefined}
        className={`${inputBase} py-2.5 ${stateClasses(error)}`}
        {...props}
      />
    </Field>
  )
}

export function Checkbox({ label, description, className = '', ...props }) {
  const autoId = useId()
  const id = props.id || autoId
  return (
    <label htmlFor={id} className={`flex cursor-pointer items-start gap-2.5 text-sm text-stone-700 ${className}`}>
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-stone-300 accent-brand-600"
        {...props}
      />
      <span>
        {label}
        {description && <span className="block text-xs text-stone-500">{description}</span>}
      </span>
    </label>
  )
}
