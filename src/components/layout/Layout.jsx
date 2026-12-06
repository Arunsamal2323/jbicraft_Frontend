import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { getShippingMethods } from '../../api/checkout'
import { useAsync } from '../../hooks/useAsync'
import { formatPrice } from '../../utils/format'
import { PageLoader } from '../common/Spinner'
import Footer from '../footer/Footer'
import Header from '../navbar/Header'

function AnnouncementBar() {
  // Free-shipping threshold comes from the backend's default shipping method.
  const { data } = useAsync(() => getShippingMethods(), [])
  const method = Array.isArray(data) ? data.find((m) => m.is_default) || data[0] : null
  return (
    <div className="bg-ink-900 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-200">
      <p className="container-page truncate py-2">
        {method?.free_shipping_threshold
          ? `Free shipping on orders above ${formatPrice(method.free_shipping_threshold)} · Authentic handcrafted heritage`
          : 'Authentic handcrafted heritage · Direct from master artisans'}
      </p>
    </div>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <AnnouncementBar />
      <Header />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
