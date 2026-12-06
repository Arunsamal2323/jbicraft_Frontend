import axios from 'axios'
import { normalizeError } from './errors'
import {
  clearTokens,
  emitSessionExpired,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from './tokenStorage'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/wp-json/karigari/v1').replace(/\/+$/, '')

/** Origin of the WordPress host — used to absolutise any relative media URL. */
export const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE_URL).origin
  } catch {
    return window.location.origin
  }
})()

const client = axios.create({
  baseURL: `${API_BASE_URL}/`,
  timeout: 30000,
  headers: { Accept: 'application/json' },
  // Auth is bearer-token based, so no cookies are needed (keeps CORS simple and works across domains).
  // A guest's bag lives only in the browser (see utils/guestCart.js).
  withCredentials: false,
})

// Endpoints that must never carry the bearer token or trigger a refresh loop.
const PUBLIC_AUTH_PATHS = ['auth/login/', 'auth/register/', 'auth/token/refresh/', 'auth/password/forgot/', 'auth/password/reset/', 'auth/email/verify/']

function isPublicAuthPath(url = '') {
  const path = url.replace(/^\/+/, '')
  return PUBLIC_AUTH_PATHS.some((p) => path.startsWith(p))
}

client.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token && !config.skipAuth && !isPublicAuthPath(config.url)) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ---------------------------------------------------------------------------
// Single-flight refresh: concurrent 401s share one refresh request.
// ---------------------------------------------------------------------------
let refreshPromise = null

export function refreshAccessToken() {
  if (!refreshPromise) {
    const refresh = getRefreshToken()
    if (!refresh) return Promise.reject(new Error('No refresh token'))
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/token/refresh/`, { refresh }, { timeout: 20000 })
      .then((res) => {
        const data = res.data?.data || {}
        if (!data.access) throw new Error('Malformed refresh response')
        setTokens({ access: data.access, refresh: data.refresh })
        return data.access
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {}
    const status = error.response?.status

    if (status === 401 && !original._retried && !isPublicAuthPath(original.url)) {
      original._retried = true
      if (getRefreshToken()) {
        try {
          const access = await refreshAccessToken()
          original.headers = { ...original.headers, Authorization: `Bearer ${access}` }
          return client(original)
        } catch (refreshError) {
          // Only end the session when the server rejected the refresh token
          // (not on a transient network failure).
          if (refreshError?.response) {
            clearTokens()
            emitSessionExpired()
          }
        }
      } else if (original.headers?.Authorization) {
        clearTokens()
        emitSessionExpired()
      }
      // Public reads should still succeed anonymously after the session ended.
      if ((original.method || 'get').toLowerCase() === 'get' && original.headers?.Authorization) {
        const headers = { ...original.headers }
        delete headers.Authorization
        return client({ ...original, headers, skipAuth: true })
      }
    }
    return Promise.reject(normalizeError(error))
  },
)

/** Unwrap the `{success, message, data, errors}` envelope. */
function unwrap(response) {
  const body = response.data
  if (body && typeof body === 'object' && 'success' in body && 'data' in body) {
    return { data: body.data, message: body.message }
  }
  return { data: body, message: null }
}

export async function request(config) {
  const response = await client(config)
  return unwrap(response)
}

export const api = {
  get: (url, params, config = {}) => request({ ...config, method: 'get', url, params }).then((r) => r.data),
  post: (url, data, config = {}) => request({ ...config, method: 'post', url, data }),
  patch: (url, data, config = {}) => request({ ...config, method: 'patch', url, data }),
  put: (url, data, config = {}) => request({ ...config, method: 'put', url, data }),
  delete: (url, config = {}) => request({ ...config, method: 'delete', url }),
}

export default client
