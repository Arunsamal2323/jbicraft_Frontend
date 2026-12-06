import { api } from './client'

/**
 * GET banners/ → [{id, title, alt, badge, line1, line2, caption, cta, link, image, image_mobile}]
 * Managed in WordPress admin → Banners (only live, in-schedule banners are returned).
 */
export const getBanners = (config) => api.get('banners/', undefined, config)
