import { api } from './client'

/** GET wishlist/ (paginated) → results: [{id, product: ProductList, variant, created_at}] */
export const getWishlist = (params = { page_size: 100 }) => api.get('wishlist/', params)

export const addToWishlist = (productId, variantId = null) =>
  api.post('wishlist/', { product_id: productId, variant_id: variantId })

export const removeFromWishlist = (itemId) => api.delete(`wishlist/${itemId}/`)

/** {quantity, variant_id?} — a variant is required for products with variants. */
export const moveWishlistToCart = (itemId, { quantity = 1, variantId } = {}) =>
  api.post(`wishlist/${itemId}/move-to-cart/`, variantId ? { quantity, variant_id: variantId } : { quantity })
