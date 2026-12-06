import { useCallback, useEffect, useRef, useState } from 'react'
import { isCancelled } from '../api/errors'

function keyOf(deps, nonce) {
  return `${deps.map((d) => (d !== null && typeof d === 'object' ? JSON.stringify(d) : String(d))).join('|')}#${nonce}`
}

/**
 * Minimal data-fetching hook: runs `fn({signal})` whenever `deps` change,
 * aborts stale requests, and exposes {data, error, loading, reload, setData}.
 * Loading is derived (the settled result belongs to an older request key), so
 * no state is set synchronously inside the effect.
 */
export function useAsync(fn, deps = [], { enabled = true, keepPrevious = true } = {}) {
  const fnRef = useRef(fn)
  const [nonce, setNonce] = useState(0)
  const [result, setResult] = useState({ key: null, data: undefined, error: null })
  const key = keyOf(deps, nonce)

  useEffect(() => {
    fnRef.current = fn
  })

  useEffect(() => {
    if (!enabled) return undefined
    const controller = new AbortController()
    Promise.resolve()
      .then(() => fnRef.current({ signal: controller.signal }))
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data, error: null })
      })
      .catch((error) => {
        if (controller.signal.aborted || isCancelled(error)) return
        setResult((r) => ({ key, data: keepPrevious ? r.data : undefined, error }))
      })
    return () => controller.abort()
  }, [key, enabled, keepPrevious])

  const current = result.key === key
  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const setData = useCallback((updater) => {
    setResult((r) => ({ ...r, data: typeof updater === 'function' ? updater(r.data) : updater }))
  }, [])

  return {
    data: current || keepPrevious ? result.data : undefined,
    error: current ? result.error : null,
    loading: enabled && !current,
    reload,
    setData,
  }
}
