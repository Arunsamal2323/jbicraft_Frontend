import { NavLink, Outlet } from 'react-router-dom'
import { Heart, MapPin, Package, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../utils/format'

const LINKS = [
  { to: '/account', label: 'Profile', icon: User, end: true },
  { to: '/orders', label: 'Orders', icon: Package },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
]

/** Shared shell for account pages: sidebar on desktop, scrollable tabs on mobile. */
export default function AccountLayout() {
  const { user } = useAuth()
  return (
    <div className="bg-cream-100/60">
      <div className="container-page py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card hidden items-center gap-3 p-4 lg:flex">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-serif text-lg text-white">
                {initials(user?.full_name || user?.email)}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-stone-500">Welcome back</p>
                <p className="truncate font-semibold text-ink-800">{user?.full_name || user?.email}</p>
              </div>
            </div>
            <nav aria-label="Account" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-4 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
              {LINKS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isActive ? 'bg-indigo-deep text-white shadow-sm' : 'bg-white text-stone-600 hover:bg-cream-300 hover:text-ink-900 lg:bg-transparent'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" /> {label}
                </NavLink>
              ))}
            </nav>
          </aside>
          <section className="min-w-0">
            <Outlet />
          </section>
        </div>
      </div>
    </div>
  )
}

export function AccountHeader({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}
