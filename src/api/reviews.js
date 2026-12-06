import { api } from './client'

/** GET reviews/?product=<slug|id> (approved only, paginated) */
export const getReviews = (product, params = {}) => api.get('reviews/', { product, ...params })

/** GET reviews/summary/?product= → {average_rating, rating_count, distribution, distribution_percent} */
export const getReviewSummary = (product) => api.get('reviews/summary/', { product })

/** Current user's reviews (any moderation status). */
export const getMyReviews = (params = { page_size: 100 }) => api.get('reviews/mine/', params)

/** {product_id, rating, title?, body?, images?} — multipart when images are attached. */
export function createReview({ productId, rating, title, body, images = [] }) {
  if (images.length) {
    const form = new FormData()
    form.append('product_id', productId)
    form.append('rating', String(rating))
    form.append('title', title || '')
    form.append('body', body || '')
    images.forEach((file) => form.append('images[]', file))
    return api.post('reviews/', form)
  }
  return api.post('reviews/', { product_id: productId, rating, title: title || '', body: body || '' })
}

export const updateReview = (id, payload) => api.patch(`reviews/${id}/`, payload)

export const deleteReview = (id) => api.delete(`reviews/${id}/`)

/** vote: "HELPFUL" | "UNHELPFUL" */
export const voteReview = (id, vote) => api.post(`reviews/${id}/vote/`, { vote })
