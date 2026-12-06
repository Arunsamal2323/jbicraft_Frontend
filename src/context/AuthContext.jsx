import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { refreshAccessToken } from '../api/client'
import { clearTokens, getRefreshToken, onSessionExpired, setTokens } from '../api/tokenStorage'
import { useToast } from './ToastContext'

const AuthContext = createContext(null)

/**
 * Session lifecycle:
 *  - boot: if a refresh token exists, exchange it for an access token and load /users/me/
 *  - login/register: keep access in memory, refresh per "remember me" choice
 *  - expiry: the API client refreshes transparently; if the refresh token is
 *    rejected, `onSessionExpired` fires and the user is signed out locally
 */
export function AuthProvider({ children }) {
  const toast = useToast()
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (getRefreshToken() ? 'loading' : 'anonymous'))

  useEffect(() => {
    if (!getRefreshToken()) return undefined
    let cancelled = false
    ;(async () => {
      try {
        await refreshAccessToken()
        const me = await authApi.getMe()
        if (!cancelled) {
          setUser(me)
          setStatus('authenticated')
        }
      } catch (error) {
        if (cancelled) return
        // Keep the refresh token on network errors so a later reload can retry.
        if (error?.response || error?.status) clearTokens()
        setUser(null)
        setStatus('anonymous')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(
    () =>
      onSessionExpired(() => {
        setUser((current) => {
          if (current) toast.info('Your session has expired. Please sign in again.')
          return null
        })
        setStatus('anonymous')
      }),
    [toast],
  )

  const establish = useCallback(
    (data, remember) => {
      setTokens({ access: data.access, refresh: data.refresh }, remember)
      setUser(data.user)
      setStatus('authenticated')
      // The API merged the guest bag into the account; explain any capped or dropped items.
      data.cart_merge?.notices?.forEach((notice) => toast.info(notice, { title: 'Your bag was updated' }))
      return data.user
    },
    [toast],
  )

  const login = useCallback(
    async ({ email, password, remember = false }) => {
      const { data } = await authApi.login(email.trim().toLowerCase(), password)
      return establish(data, remember)
    },
    [establish],
  )

  const register = useCallback(
    async (payload, remember = false) => {
      const { data, message } = await authApi.register(payload)
      establish(data, remember)
      return message
    },
    [establish],
  )

  const logout = useCallback(async ({ silent = false } = {}) => {
    const refresh = getRefreshToken()
    try {
      if (refresh) await authApi.logout(refresh)
    } catch {
      /* token may already be invalid — local sign-out still proceeds */
    }
    clearTokens()
    setUser(null)
    setStatus('anonymous')
    if (!silent) toast.success('You have been signed out.')
  }, [toast])

  /** Local-only sign-out (e.g. after a password change revoked every refresh token). */
  const endSession = useCallback(() => {
    clearTokens()
    setUser(null)
    setStatus('anonymous')
  }, [])

  const refreshUser = useCallback(async () => {
    const me = await authApi.getMe()
    setUser(me)
    return me
  }, [])

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && Boolean(user),
      isLoading: status === 'loading',
      login,
      register,
      logout,
      endSession,
      refreshUser,
      setUser,
    }),
    [user, status, login, register, logout, endSession, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
