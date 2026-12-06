/**
 * Token storage policy
 * --------------------
 * - The short-lived ACCESS token lives only in memory (never persisted), so it
 *   cannot be read back from storage by injected scripts after a reload.
 * - The REFRESH token is needed to restore a session after a reload. The
 *   backend returns it in the JSON body (no httpOnly cookie), so it is kept in
 *   sessionStorage by default (cleared when the tab closes) or in localStorage
 *   only when the user ticks "Keep me signed in". The backend rotates and
 *   blacklists refresh tokens on every use and on logout, limiting replay.
 * - No user profile data or passwords are ever persisted.
 */

const REFRESH_KEY = 'kg.rt'

let accessToken = null
const listeners = new Set()

function safe(fn, fallback = null) {
  try {
    return fn()
  } catch {
    return fallback
  }
}

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token) {
  accessToken = token || null
}

export function getRefreshToken() {
  return safe(() => sessionStorage.getItem(REFRESH_KEY)) || safe(() => localStorage.getItem(REFRESH_KEY))
}

function persistedInLocal() {
  return Boolean(safe(() => localStorage.getItem(REFRESH_KEY)))
}

/** Store a (possibly rotated) refresh token. `remember` decides the storage on first write. */
export function setRefreshToken(token, remember) {
  const useLocal = remember ?? persistedInLocal()
  safe(() => sessionStorage.removeItem(REFRESH_KEY))
  safe(() => localStorage.removeItem(REFRESH_KEY))
  if (!token) return
  safe(() => (useLocal ? localStorage : sessionStorage).setItem(REFRESH_KEY, token))
}

export function setTokens({ access, refresh }, remember) {
  setAccessToken(access)
  if (refresh) setRefreshToken(refresh, remember)
}

export function clearTokens() {
  accessToken = null
  setRefreshToken(null)
}

/** Notified when the session ends involuntarily (refresh failed / token revoked). */
export function onSessionExpired(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function emitSessionExpired() {
  listeners.forEach((listener) => listener())
}
