import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useWishlist } from '../context/WishlistContext'
import { useRequireAuth } from './useRequireAuth'

/** Add-to-cart (guests too) / wishlist (sign-in required) actions with toast feedback. */
export function useProductActions() {
  const cart = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
  const requireAuth = useRequireAuth()
  const navigate = useNavigate()

  const addToCart = useCallback(
    async (product, { variantId = null, quantity = 1, buyNow = false } = {}) => {
      if (product.has_variants && !variantId) {
        toast.info('Please choose an option first.')
        navigate(`/products/${product.slug}`)
        return false
      }
      try {
        await cart.addItem(product.id, variantId, quantity)
        if (buyNow) navigate('/checkout')
        else
          toast.success(`${product.name} was added to your bag.`, {
            title: 'Added to bag',
            action: { label: 'View bag', onClick: () => navigate('/cart') },
          })
        return true
      } catch (error) {
        toast.error(error.message)
        return false
      }
    },
    [cart, toast, navigate],
  )

  const toggleWishlist = useCallback(
    async (product, variantId = null) => {
      if (!requireAuth('Sign in to save items to your wishlist.')) return
      try {
        if (wishlist.has(product.id)) {
          await wishlist.remove(product.id)
          toast.info('Removed from your wishlist.')
        } else {
          const message = await wishlist.add(product.id, variantId)
          toast.success(message || 'Saved to your wishlist.')
        }
      } catch (error) {
        toast.error(error.message)
      }
    },
    [wishlist, toast, requireAuth],
  )

  return {
    addToCart,
    toggleWishlist,
    isWishlisted: wishlist.has,
    isWishlistPending: wishlist.isPending,
    isAdding: Boolean(cart.pending.add),
  }
}
