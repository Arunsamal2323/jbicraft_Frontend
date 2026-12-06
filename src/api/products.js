import { api } from './client'

function clean(params = {}) {
  const result = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '' || value === false) continue
    result[key] = value
  }
  return result
}

/** GET categories/tree/ → [{id, name, slug, image, children: [...]}] */
export const getCategoryTree = (config) => api.get('categories/tree/', undefined, config)

/** GET categories/{slug}/ → CategorySerializer (with breadcrumbs) */
export const getCategory = (slug, config) => api.get(`categories/${encodeURIComponent(slug)}/`, undefined, config)

/** GET brands/ (paginated) */
export const getBrands = (params = { page_size: 100 }, config) => api.get('brands/', params, config)

/**
 * GET products/ — paginated {count, next, previous, results}.
 * Filters: search, category, brand (comma slugs), min_price, max_price,
 * min_rating, min_discount, in_stock, has_variants, attributes, is_featured,
 * is_new_arrival, is_bestseller,
 * sort (price_asc|price_desc|newest|popularity|rating|discount|name), page, page_size
 */
export const getProducts = (params = {}, config) => api.get('products/', clean(params), config)

/** GET products/facets/ → {brands: [{slug,name,count}], categories: [...], total} */
export const getProductFacets = (params = {}, config) => api.get('products/facets/', clean(params), config)

/** GET products/{slug|uuid}/ → ProductDetailSerializer */
export const getProduct = (lookup, config) => api.get(`products/${encodeURIComponent(lookup)}/`, undefined, config)
