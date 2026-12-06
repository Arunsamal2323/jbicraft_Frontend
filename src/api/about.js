import { api } from './client'

/**
 * GET about/gallery/ → { "1": url, "3": url, … } (only the slots that have a photo).
 * Managed in WordPress admin → Settings → About photos.
 */
export const getAboutImages = (config) => api.get('about/gallery/', undefined, config)
