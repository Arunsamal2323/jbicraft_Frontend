// Money arrives from the backend as decimal strings (never floats).
const inrWhole = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const inrPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function toNumber(value) {
  if (value === null || value === undefined || value === '') return 0
  const n = typeof value === 'number' ? value : Number.parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

export function formatPrice(value) {
  const n = Math.round(toNumber(value) * 100) / 100
  // Whole rupees render without decimals; amounts with paise always show two digits.
  return Number.isInteger(n) ? inrWhole.format(n) : inrPaise.format(n)
}

export function discountPercent(mrp, price, provided) {
  if (provided !== undefined && provided !== null && toNumber(provided) > 0) return Math.round(toNumber(provided))
  const m = toNumber(mrp)
  const p = toNumber(price)
  if (m <= 0 || p >= m) return 0
  return Math.round(((m - p) / m) * 100)
}

export function formatRating(value) {
  const n = toNumber(value)
  return n ? n.toFixed(1) : '0.0'
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})
const shortDateFormatter = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

function parseDate(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(value) {
  const d = parseDate(value)
  return d ? dateFormatter.format(d) : ''
}

export function formatDateTime(value) {
  const d = parseDate(value)
  return d ? dateTimeFormatter.format(d) : ''
}

export function formatShortDate(value) {
  const d = parseDate(value)
  return d ? shortDateFormatter.format(d) : ''
}

export function deliveryWindow(from, to) {
  if (!from && !to) return ''
  if (from && to && from !== to) return `${formatShortDate(from)} – ${formatShortDate(to)}`
  return formatShortDate(from || to)
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function humanize(value) {
  if (!value) return ''
  return String(value)
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function initials(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'U'
  )
}
