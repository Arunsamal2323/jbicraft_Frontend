/**
 * Centralized API error normalisation.
 *
 * Every backend error uses the envelope `{success:false, message, data:null, errors}`
 * where `errors` is either a field map (`{field: ["msg"]}`), `{detail: "..."}`,
 * `{code: [...]}` or `{non_field_errors: [...]}`. This module turns any axios
 * error into an `ApiError` with a user-friendly message plus field errors that
 * forms can render inline.
 */

const STATUS_MESSAGES = {
  400: 'Please check the details and try again.',
  401: 'Your session has expired. Please sign in again.',
  402: 'Payment could not be processed. Please try again.',
  403: 'You do not have permission to do that.',
  404: 'We could not find what you were looking for.',
  409: 'This action conflicts with the current state. Please refresh and try again.',
  422: 'Some of the information provided is invalid.',
  429: 'Too many attempts. Please wait a moment and try again.',
  500: 'Something went wrong on our side. Please try again shortly.',
  502: 'A partner service is temporarily unavailable. Please try again.',
  503: 'The service is temporarily unavailable. Please try again shortly.',
}

// Backend messages that are generic/technical and should be replaced by our wording.
const GENERIC_BACKEND_MESSAGES = new Set([
  'Request failed',
  'Validation failed',
  'Authentication failed',
  'Authentication credentials were not provided',
  'Resource not found',
  'An unexpected error occurred. Please try again later',
])

export class ApiError extends Error {
  constructor({ message, status = 0, fieldErrors = {}, code = null, raw = null, retryAfter = null }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    this.code = code
    this.raw = raw
    this.retryAfter = retryAfter
  }

  get isNetwork() {
    return this.status === 0
  }

  get isAuth() {
    return this.status === 401
  }
}

function firstString(value) {
  if (value == null) return null
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return firstString(value[0])
  if (typeof value === 'object') return firstString(Object.values(value)[0])
  return String(value)
}

/** Flatten `{field: ["a","b"], nested: {x: ["c"]}}` into `{field: "a", "nested.x": "c"}`. */
function flattenFieldErrors(errors, prefix = '') {
  const result = {}
  if (!errors || typeof errors !== 'object' || Array.isArray(errors)) return result
  for (const [key, value] of Object.entries(errors)) {
    if (['detail', 'code', 'retry_after_seconds', 'status', 'checks'].includes(key)) continue
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenFieldErrors(value, path))
    } else {
      const message = firstString(value)
      if (message) result[path] = message
    }
  }
  return result
}

export function normalizeError(error) {
  if (error instanceof ApiError) return error

  // Request was cancelled by an AbortController — callers usually ignore these.
  if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
    return new ApiError({ message: 'Request cancelled', status: -1, code: 'cancelled' })
  }

  const response = error?.response
  if (!response) {
    const timeout = error?.code === 'ECONNABORTED'
    return new ApiError({
      message: timeout
        ? 'The server took too long to respond. Please try again.'
        : 'Unable to reach the server. Check your connection and try again.',
      status: 0,
      code: timeout ? 'timeout' : 'network_error',
      raw: error,
    })
  }

  const { status, data } = response
  const envelope = data && typeof data === 'object' ? data : {}
  const errors = envelope.errors
  const fieldErrors = flattenFieldErrors(errors)
  const nonField = fieldErrors.non_field_errors
  delete fieldErrors.non_field_errors

  let code = null
  if (errors && typeof errors === 'object') code = firstString(errors.code)

  const detail = errors && typeof errors === 'object' ? firstString(errors.detail) : null
  const backendMessage = typeof envelope.message === 'string' ? envelope.message : null

  let message = null
  if (nonField) message = nonField
  else if (backendMessage && !GENERIC_BACKEND_MESSAGES.has(backendMessage)) message = backendMessage
  else if (detail && status !== 401 && status < 500) message = detail
  else if (Object.keys(fieldErrors).length) message = 'Please correct the highlighted fields.'
  // Never surface raw stack traces / HTML pages.
  if (!message || message.length > 300 || /<html|Traceback/i.test(message)) {
    message = STATUS_MESSAGES[status] || (status >= 500 ? STATUS_MESSAGES[500] : STATUS_MESSAGES[400])
  }
  // 401s about credentials (wrong password, locked account) carry a useful detail;
  // token/session 401s fall back to the generic "session expired" wording.
  if (status === 401 && detail && !/token|credentials were not provided/i.test(detail)) message = detail

  const retryAfter = errors?.retry_after_seconds ?? null
  if (status === 429 && retryAfter) {
    message = `Too many attempts. Please try again in ${retryAfter} second${retryAfter === 1 ? '' : 's'}.`
  }

  return new ApiError({ message, status, fieldErrors, code, raw: envelope, retryAfter })
}

export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  return error.message || fallback
}

export function isCancelled(error) {
  return error?.status === -1 || error?.code === 'cancelled'
}
