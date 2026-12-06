import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

/**
 * Returns `guard(message?)` → true when signed in; otherwise sends the user to
 * /login (remembering where they were) and returns false.
 */
export function useRequireAuth() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()

  return useCallback(
    (message = 'Please sign in to continue.') => {
      if (isAuthenticated) return true
      toast.info(message)
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } })
      return false
    },
    [isAuthenticated, navigate, location, toast],
  )
}
