import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import * as cartApi from '../api/cart'
import * as couponApi from '../api/coupons'
import { addGuestLine, emptyCart, readGuestCart, writeGuestCart } from '../utils/guestCart'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

/**
 * Signed-in users: the bag is stored on their account (server-side).
 * Visitors who are not signed in: the bag lives ONLY in this browser (utils/guestCart.js) and is never
 * stored on the server. The server just prices it (cart/preview). When the visitor signs in or registers,
 * the items are sent with that request and merged into the account bag (see api/auth.js).
 * Either way, totals, GST, discounts and shipping are computed by the server, never on the client.
 *
 * State is tagged with the owner it belongs to (user id or 'guest'), so signing
 * in/out (or switching accounts) never shows another owner's cart.
 */
export function CartProvider({ children }) {
  const { user, isAuthenticated, isLoading } = useAuth()
  // Wait for session restore so a returning user's cart is not briefly fetched as a guest.
  const userId = isLoading ? null : isAuthenticated ? user?.id : 'guest'
  const [state, setState] = useState({ owner: null, cart: null, error: null })
  const [pending, setPending] = useState({}) // {itemId|'add'|'coupon'|'clear': true}
  const shippingRef = useRef(null)
  const ownerRef = useRef(userId)

  useEffect(() => {
    ownerRef.current = userId
  })

  const markPending = (key, value) =>
    setPending((p) => {
      const next = { ...p }
      if (value) next[key] = true
      else delete next[key]
      return next
    })

  /** Re-fetch the priced cart; `shippingMethod` (string|null) changes the quoted method. */
  const refresh = useCallback(async (shippingMethod) => {
    if (shippingMethod !== undefined) shippingRef.current = shippingMethod || null
    const owner = ownerRef.current
    if (!owner) return null
    try {
      let data
      if (owner === 'guest') {
        const items = readGuestCart()
        data = items.length ? await cartApi.previewCart(items, shippingRef.current) : emptyCart()
      } else {
        data = await cartApi.getCart(shippingRef.current)
      }
      if (ownerRef.current === owner) setState({ owner, cart: data, error: null })
      return data
    } catch (error) {
      if (ownerRef.current === owner) setState((s) => ({ ...s, owner, error }))
      throw error
    }
  }, [])

  useEffect(() => {
    if (!userId) {
      shippingRef.current = null
      return
    }
    refresh().catch(() => {})
  }, [userId, refresh])

  // After a mutation, re-quote with the selected shipping method if it differs from the default.
  const apply = useCallback(async (key, fn) => {
    const owner = ownerRef.current
    if (!owner) throw new Error('Please wait a moment while we load your session.')
    markPending(key, true)
    try {
      const { data, message } = await fn()
      let next = data
      if (owner !== 'guest' && shippingRef.current && data?.shipping_method !== shippingRef.current && data?.items?.length) {
        next = await cartApi.getCart(shippingRef.current)
      }
      if (next && ownerRef.current === owner) setState({ owner, cart: next, error: null })
      return { cart: next, message }
    } finally {
      markPending(key, false)
    }
  }, [])

  /** Guest bag: change the browser copy, let the server price/validate it, and only then keep the change. */
  const guestMutate = useCallback(async (items, lineId, message) => {
    const cart = items.length ? await cartApi.previewCart(items, shippingRef.current, lineId) : emptyCart()
    writeGuestCart(items)
    return { data: cart, message }
  }, [])
  const isGuest = () => ownerRef.current === 'guest'

  const addItem = useCallback(
    (productId, variantId = null, quantity = 1) =>
      apply('add', () => {
        if (!isGuest()) return cartApi.addCartItem({ productId, variantId, quantity })
        const { items, lineId } = addGuestLine(readGuestCart(), { productId, variantId, quantity })
        return guestMutate(items, lineId, 'Added to your bag.')
      }),
    [apply, guestMutate],
  )
  const updateItem = useCallback(
    (itemId, quantity) =>
      apply(itemId, () => {
        if (!isGuest()) return cartApi.updateCartItem(itemId, quantity)
        const items = readGuestCart().map((l) => (l.id === itemId ? { ...l, quantity } : l))
        return guestMutate(items, itemId, 'Bag updated.')
      }),
    [apply, guestMutate],
  )
  const removeItem = useCallback(
    (itemId) =>
      apply(itemId, () => {
        if (!isGuest()) return cartApi.removeCartItem(itemId)
        return guestMutate(readGuestCart().filter((l) => l.id !== itemId), null, 'Item removed.')
      }),
    [apply, guestMutate],
  )
  const clear = useCallback(
    () => apply('clear', () => (isGuest() ? guestMutate([], null, 'Your bag has been cleared.') : cartApi.clearCart())),
    [apply, guestMutate],
  )
  const applyCoupon = useCallback(
    (code) =>
      apply('coupon', () => {
        if (isGuest()) throw new Error('Please sign in to apply a coupon.')
        return couponApi.applyCoupon(code.trim().toUpperCase())
      }),
    [apply],
  )
  const removeCoupon = useCallback(
    () => apply('coupon', () => (isGuest() ? guestMutate(readGuestCart(), null, '') : couponApi.removeCoupon())),
    [apply, guestMutate],
  )

  const mine = Boolean(userId) && state.owner === userId
  const cart = mine ? state.cart : null
  const error = mine ? state.error : null
  const status = !userId ? 'idle' : cart ? 'ready' : error ? 'error' : 'loading'

  const value = useMemo(
    () => ({
      cart,
      items: cart?.items || [],
      itemCount: cart?.item_count || 0,
      status,
      error,
      pending,
      isEmpty: !cart?.items?.length,
      refresh,
      addItem,
      updateItem,
      removeItem,
      clear,
      applyCoupon,
      removeCoupon,
    }),
    [cart, status, error, pending, refresh, addItem, updateItem, removeItem, clear, applyCoupon, removeCoupon],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
