import { api } from './client'

/** GET orders/ (paginated) — filters: status, payment_status, ordering, search */
export const getOrders = (params = {}, config) => api.get('orders/', params, config)

export const getOrder = (id) => api.get(`orders/${id}/`)

export const cancelOrder = (id, reason = '') => api.post(`orders/${id}/cancel/`, { reason })
