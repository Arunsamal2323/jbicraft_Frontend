import { api } from './client'

/** All cart endpoints return the full server-priced cart (CartSerializer). */
export const getCart = (shippingMethod, config) =>
  api.get('cart/', shippingMethod ? { shipping_method: shippingMethod } : undefined, config)

export const clearCart = () => api.delete('cart/')

/** {product_id, variant_id?, quantity} */
export const addCartItem = ({ productId, variantId = null, quantity = 1 }) =>
  api.post('cart/items/', { product_id: productId, variant_id: variantId, quantity })

export const updateCartItem = (itemId, quantity) => api.patch(`cart/items/${itemId}/`, { quantity })

export const removeCartItem = (itemId) => api.delete(`cart/items/${itemId}/`)

/**
 * Prices a guest's bag without storing it (cart/preview/). The items stay in the browser.
 * `strictId` = the line being added/changed; the server rejects it with a clear message if it exceeds stock.
 * Resolves to the priced cart (same shape as getCart).
 */
export const previewCart = async (items, shippingMethod, strictId) => {
  const { data } = await api.post('cart/preview/', {
    items: items.map(({ id, product_id, variant_id, quantity }) => ({ id, product_id, variant_id, quantity })),
    shipping_method: shippingMethod || undefined,
    strict_id: strictId || undefined,
  })
  return data
}
