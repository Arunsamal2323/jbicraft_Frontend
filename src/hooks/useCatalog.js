import { createElement, createContext, useContext, useMemo } from 'react'
import { getCategoryTree } from '../api/products'
import { useAsync } from './useAsync'

const CatalogContext = createContext(null)

/** Loads the (cached server-side) category tree once and shares it across the app. */
export function CatalogProvider({ children }) {
  const { data, loading, error, reload } = useAsync(({ signal }) => getCategoryTree({ signal }), [])

  const value = useMemo(() => {
    const tree = Array.isArray(data) ? data : []
    const flat = []
    const walk = (nodes, parent = null, depth = 0) =>
      nodes.forEach((node) => {
        flat.push({ ...node, parentSlug: parent?.slug || null, depth })
        walk(node.children || [], node, depth + 1)
      })
    walk(tree)
    const bySlug = new Map(flat.map((c) => [c.slug, c]))
    return { tree, flat, bySlug, loading, error, reload }
  }, [data, loading, error, reload])

  return createElement(CatalogContext.Provider, { value }, children)
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used inside <CatalogProvider>')
  return ctx
}
