import { clearGuestCart, readGuestCart } from '../utils/guestCart'
import { api } from './client'

/**
 * Signing in / registering is the moment the browser bag is saved: its items are sent along and the server
 * merges them into the account bag. If the request fails nothing is cleared, so the visitor keeps their bag.
 */
const withBag = (body) => {
  const cart_items = readGuestCart()
  return cart_items.length ? { ...body, cart_items } : body
}
const clearBagAfter = (promise) => promise.then((res) => (clearGuestCart(), res))

/** POST auth/register/ → {access, refresh, user, cart_merge} */
export const register = (payload) => clearBagAfter(api.post('auth/register/', withBag(payload)))

/** POST auth/login/ → {access, refresh, user, cart_merge} */
export const login = (email, password) => clearBagAfter(api.post('auth/login/', withBag({ email, password })))

/** POST auth/logout/ — blacklists the refresh token (requires auth). */
export const logout = (refresh) => api.post('auth/logout/', { refresh })

export const forgotPassword = (email) => api.post('auth/password/forgot/', { email })

/** {uid, token, new_password, confirm_password} */
export const resetPassword = (payload) => api.post('auth/password/reset/', payload)

/** {current_password, new_password, confirm_password} — revokes every refresh token. */
export const changePassword = (payload) => api.post('auth/password/change/', payload)

export const verifyEmail = (uid, token) => api.post('auth/email/verify/', { uid, token })

export const resendVerificationEmail = () => api.post('auth/email/resend/', {})

/** GET users/me/ → UserSerializer */
export const getMe = () => api.get('users/me/')

/** PATCH users/me/ — first_name, last_name, mobile_number, date_of_birth */
export const updateMe = (payload) => api.patch('users/me/', payload)
