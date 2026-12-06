import { api } from './client'

/** Applies a coupon to the cart → priced cart. */
export const applyCoupon = (code) => api.post('cart/coupon/', { code })

/** Removes the cart coupon → priced cart. */
export const removeCoupon = () => api.delete('cart/coupon/')

/** Dry-run validation against the current cart → {code, description, discount, subtotal, grand_total} */
export const validateCoupon = (code) => api.post('coupons/validate/', { code })
