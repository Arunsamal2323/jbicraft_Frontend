import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The WordPress plugin allows CORS from the "Frontend URL" you configure (default
// http://localhost:3000), so the dev server is pinned to that port.
// strictPort fails loudly instead of drifting to another port.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: 'localhost',
    port: 3000,
    strictPort: true,
  },
  preview: {
    host: 'localhost',
    port: 3000,
    strictPort: true,
  },
})
