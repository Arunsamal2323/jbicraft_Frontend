import { api } from './client'

/** POST contact/ — public. {name, email, phone?, subject?, message, website?(honeypot)} */
export const sendContactMessage = (payload) => api.post('contact/', payload)
