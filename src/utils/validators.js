// Mirrors backend validation (apps/common/validators.py) for instant feedback;
// the server remains the source of truth.

export const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/
export const INDIAN_PINCODE_RE = /^[1-9][0-9]{5}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function normalizeMobile(value = '') {
  let digits = String(value).replace(/[\s\-()]/g, '')
  if (digits.startsWith('+91')) digits = digits.slice(3)
  else if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits
}

export const rules = {
  required: (label = 'This field') => (v) => (String(v ?? '').trim() ? null : `${label} is required.`),
  email: () => (v) => (!v || EMAIL_RE.test(String(v).trim()) ? null : 'Enter a valid email address.'),
  mobile: () => (v) => (!v || INDIAN_MOBILE_RE.test(normalizeMobile(v)) ? null : 'Enter a valid 10-digit Indian mobile number.'),
  pincode: () => (v) => (!v || INDIAN_PINCODE_RE.test(String(v).trim()) ? null : 'Enter a valid 6-digit pincode.'),
  minLength: (n, label = 'This field') => (v) => (!v || String(v).length >= n ? null : `${label} must be at least ${n} characters.`),
  maxLength: (n, label = 'This field') => (v) => (!v || String(v).length <= n ? null : `${label} must be at most ${n} characters.`),
  password: () => (v) => {
    if (!v) return null
    if (v.length < 8) return 'Password must be at least 8 characters.'
    if (/^\d+$/.test(v)) return 'Password cannot be entirely numeric.'
    return null
  },
  matches: (getOther, message = 'Values do not match.') => (v, values) => (v === getOther(values) ? null : message),
}

/** Run `{field: [rule, ...]}` against `values` → `{field: message}` (first failing rule). */
export function validate(values, schema) {
  const errors = {}
  for (const [field, fieldRules] of Object.entries(schema)) {
    for (const rule of fieldRules) {
      const message = rule(values[field], values)
      if (message) {
        errors[field] = message
        break
      }
    }
  }
  return errors
}
