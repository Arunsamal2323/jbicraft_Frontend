import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import * as wishlistApi from '../api/wishlist'
import { useAuth } from './AuthContext'

const WishlistContext = createContext(null)

/** Wishlist items for the signed-in user (state is tagged with its owner, see CartContext). */
export function WishlistProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const userId = isAuthenticated ? user?.id : null
  const [state, setState] = useState({ owner: null, items: null, error: null })
  const [pending, setPending] = useState({}) // {productId: true}
  const ownerRef = useRef(userId)

  useEffect(() => {
    ownerRef.current = userId
  })

  const refresh = useCallback(async () => {
    const owner = ownerRef.current
    if (!owner) return
    try {
      const data = await wishlistApi.getWishlist()
      if (ownerRef.current === owner) setState({ owner, items: data?.results || [], error: null })
    } catch (error) {
      if (ownerRef.current === owner) setState((s) => ({ ...s, owner, error }))
    }
  }, [])

  useEffect(() => {
    if (userId) refresh()
  }, [userId, refresh])

  const mine = Boolean(userId) && state.owner === userId
  const items = useMemo(() => (mine && state.items ? state.items : []), [mine, state.items])
  const error = mine ? state.error : null
  const status = !userId ? 'idle' : mine && state.items ? 'ready' : error ? 'error' : 'loading'

  const byProduct = useMemo(() => {
    const map = new Map()
    items.forEach((item) => map.set(String(item.product?.id), item))
    return map
  }, [items])

  const setBusy = (productId, busy) =>
    setPending((p) => {
      const next = { ...p }
      if (busy) next[productId] = true
      else delete next[productId]
      return next
    })

  const updateItems = (updater) => setState((s) => ({ ...s, items: updater(s.items || []) }))

  const add = useCallback(async (productId, variantId = null) => {
    setBusy(productId, true)
    try {
      const { data, message } = await wishlistApi.addToWishlist(productId, variantId)
      updateItems((list) => [data, ...list.filter((i) => String(i.product?.id) !== String(productId))])
      return message
    } finally {
      setBusy(productId, false)
    }
  }, [])

  const remove = useCallback(
    async (productId) => {
      const item = byProduct.get(String(productId))
      if (!item) return null
      setBusy(productId, true)
      try {
        const { message } = await wishlistApi.removeFromWishlist(item.id)
        updateItems((list) => list.filter((i) => i.id !== item.id))
        return message
      } finally {
        setBusy(productId, false)
      }
    },
    [byProduct],
  )

  const moveToCart = useCallback(async (item, options) => {
    setBusy(item.product.id, true)
    try {
      const { message } = await wishlistApi.moveWishlistToCart(item.id, options)
      updateItems((list) => list.filter((i) => i.id !== item.id))
      return message
    } finally {
      setBusy(item.product.id, false)
    }
  }, [])

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      status,
      error,
      pending,
      has: (productId) => byProduct.has(String(productId)),
      isPending: (productId) => Boolean(pending[productId]),
      add,
      remove,
      moveToCart,
      refresh,
    }),
    [items, status, error, pending, byProduct, add, remove, moveToCart, refresh],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>')
  return ctx
}
