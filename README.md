# Karigari storefront (React + Vite) — headless WordPress/WooCommerce

React 19 + Vite + Tailwind storefront. The backend is **WordPress + WooCommerce** with the
`karigari-headless` plugin (shipped alongside this project).

## Run
```bash
cp .env.example .env     # set VITE_API_BASE_URL to https://YOUR-WP/wp-json/karigari/v1
npm install
npm run dev              # http://localhost:3000
```
`Settings → Karigari Headless → Frontend URL` in WordPress must match the origin you open
(CORS allows only that origin). For production run `npm run build` and host `dist/`
(add an SPA fallback so every path serves `index.html`).

## How it talks to WordPress
* `src/api/*` — one module per feature; all calls go through `src/api/client.js`.
* Auth: bearer access token (memory) + rotating refresh token (`tokenStorage.js`).
* Bag: signed-out visitors' bags stay in the browser only (localStorage, priced by `cart/preview`); signing in at checkout merges them into the account bag. Nothing is stored for visitors who never sign in.
* Payments: Razorpay modal / Cashfree redirect; confirmation is verified server-side + by webhook.

## Home banners
Order of preference: **1) WordPress** (wp-admin → Banners), **2) local files** (`public/images/banners/` listed in
`src/config/banners.js`), **3) category images**. Upload in WordPress for day-to-day changes; the local files are a fallback.

## About-page photos
**WordPress first:** Settings → About photos (10 slots). **Fallback:** `public/images/about/1.jpg … 10.jpg`
(slot 3 is also the large portrait). Product, category and review images always come from WordPress.

## Deploy as a fully separate site (headless)
| | Where | Example |
|---|---|---|
| Storefront (this repo) | Vercel / Netlify / Cloudflare Pages / any static host | `https://shop.example.com` |
| WordPress + WooCommerce + plugin | Any WP host | `https://cms.example.com` |

1. Build: `npm run build`, deploy `dist/`. SPA fallback files are included (`public/_redirects` for Netlify/Cloudflare, `vercel.json` for Vercel). On Nginx use `try_files $uri /index.html;`.
2. Set `VITE_API_BASE_URL` on the host (see `.env.production.example`).
3. In WordPress → Settings → Karigari Headless: set **Frontend URL** to the storefront domain, then switch **Headless mode** to Yes.
4. The two sites share no theme, cookies or domain. Only API calls cross between them.
5. SEO note: this is a client-rendered SPA. If product pages must rank well, add pre-rendering later (e.g. a prerender service or moving the same API to Next.js).
