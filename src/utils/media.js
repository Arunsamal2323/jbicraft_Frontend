import { API_ORIGIN } from '../api/client'

/**
 * Product/category/review images come back either as absolute URLs (built by
 * the backend from the request) or as relative media paths (`/media/...`,
 * e.g. in the category tree). Normalise both to something an <img> can load.
 */
export function mediaUrl(value) {
  if (!value || typeof value !== 'string') return null
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:')) return value
  if (value.startsWith('/')) return `${API_ORIGIN}${value}`
  return `${API_ORIGIN}/media/${value}`
}
