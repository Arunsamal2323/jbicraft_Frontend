import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Heart, LogOut, MapPin, Menu, Package, Search, ShoppingBag, User, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useCatalog } from '../../hooks/useCatalog'
import { STORE_NAME } from '../../utils/constants'
import SearchPanel from './SearchPanel'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Shop' },
  { to: '/products?sort=discount&min_discount=10', label: 'Offers', match: 'min_discount' },
]

const PAGE_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2 focus:outline-none">
      <img
        src="/jbicraft-logo.png"
        alt="JBI CRAFT"
        className={`h-35 w-auto object-contain transition ${light ? 'brightness-0 invert' : ''}`}
      />
    </Link>
  )
}

function CountBadge({ count }) {
  if (!count) return null
  return (
    <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
      {count > 99 ? '99+' : count}
    </span>
  )
}

function useOutsideClose(open, onClose) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
  return ref
}

function CollectionsMenu() {
  const { tree } = useCatalog()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useOutsideClose(open, close)
  if (!tree.length) return null
  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={close}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-600 transition-colors hover:text-ink-900"
      >
        Collections <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-1/2 top-full z-50 w-[min(760px,90vw)] -translate-x-1/2 pt-3">
          <div className="animate-slide-up rounded-xl border border-stone-200 bg-white p-6 shadow-lift">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3">
              {tree.map((cat) => (
                <div key={cat.slug}>
                  <Link to={`/products?category=${cat.slug}`} onClick={close} className="font-serif text-base text-ink-800 hover:text-brand-700">
                    {cat.name}
                  </Link>
                  {cat.children?.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {cat.children.map((child) => (
                        <li key={child.slug}>
                          <Link to={`/products?category=${child.slug}`} onClick={close} className="text-sm text-stone-500 transition-colors hover:text-brand-700">
                            {child.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
              <p className="text-xs text-stone-500">Authentic handcrafted pieces, sourced directly from artisan clusters.</p>
              <Link to="/products" onClick={close} className="text-xs font-bold uppercase tracking-wider text-brand-700 hover:text-brand-800">
                View all →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AccountMenu() {
  const { user, isAuthenticated, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useOutsideClose(open, close)
  const navigate = useNavigate()

  if (!isAuthenticated) {
    return (
      <Link to="/login" className="rounded-full p-2 text-stone-700 transition-colors hover:bg-stone-100 hover:text-ink-900" aria-label="Sign in">
        <User className="h-5 w-5" strokeWidth={1.7} />
      </Link>
    )
  }

  const items = [
    { to: '/account', label: 'My profile', icon: User },
    { to: '/orders', label: 'My orders', icon: Package },
    { to: '/account/addresses', label: 'Addresses', icon: MapPin },
    { to: '/wishlist', label: 'Wishlist', icon: Heart },
  ]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="flex items-center gap-1.5 rounded-full p-2 text-stone-700 transition-colors hover:bg-stone-100 hover:text-ink-900"
      >
        <User className="h-5 w-5" strokeWidth={1.7} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-60 animate-slide-up overflow-hidden rounded-xl border border-stone-200 bg-white shadow-lift">
          <div className="border-b border-stone-100 bg-cream-100 px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-stone-500">Signed in as</p>
            <p className="truncate text-sm font-semibold text-ink-800">{user?.full_name || user?.email}</p>
          </div>
          <ul className="py-1.5">
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link role="menuitem" to={to} onClick={close} className="flex items-center gap-3 px-4 py-2 text-sm text-stone-700 hover:bg-cream-200 hover:text-ink-900">
                  <Icon className="h-4 w-4 text-stone-400" /> {label}
                </Link>
              </li>
            ))}
            <li className="mt-1 border-t border-stone-100 pt-1">
              <button
                role="menuitem"
                type="button"
                onClick={async () => {
                  close()
                  await logout()
                  navigate('/')
                }}
                className="flex w-full items-center gap-3 px-4 py-2 text-sm text-stone-700 hover:bg-cream-200 hover:text-red-700"
              >
                <LogOut className="h-4 w-4 text-stone-400" /> Sign out
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}

function MobileMenu({ open, onClose }) {
  const { tree } = useCatalog()
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    if (!open) return undefined
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null
  const link = 'flex items-center justify-between py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink-800'

  return (
    <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 animate-fade-in bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm animate-slide-in-right flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <Logo />
          <button type="button" onClick={onClose} className="rounded-full p-2 text-stone-600 hover:bg-stone-100" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-5 py-3" aria-label="Mobile">
          <div className="divide-y divide-stone-100">
            <Link to="/" onClick={onClose} className={link}>Home</Link>
            <Link to="/products" onClick={onClose} className={link}>Shop all</Link>
            {/* Offers link hidden: <Link to="/products?sort=discount&min_discount=10" onClick={onClose} className={link}>Offers</Link> */}
            <Link to="/about" onClick={onClose} className={link}>About</Link>
            <Link to="/contact" onClick={onClose} className={link}>Contact</Link>
            {tree.map((cat) => (
              <div key={cat.slug}>
                <div className="flex items-center justify-between">
                  <Link to={`/products?category=${cat.slug}`} onClick={onClose} className={`${link} flex-1`}>
                    {cat.name}
                  </Link>
                  {cat.children?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setExpanded(expanded === cat.slug ? null : cat.slug)}
                      className="p-2 text-stone-500"
                      aria-expanded={expanded === cat.slug}
                      aria-label={`Show ${cat.name} sub-collections`}
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${expanded === cat.slug ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>
                {expanded === cat.slug && (
                  <ul className="mb-3 ml-3 space-y-2 border-l border-gold-500/40 pl-4">
                    {cat.children.map((child) => (
                      <li key={child.slug}>
                        <Link to={`/products?category=${child.slug}`} onClick={onClose} className="text-sm text-stone-600">
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </nav>
        <div className="border-t border-stone-100 bg-cream-100 px-5 py-4">
          {isAuthenticated ? (
            <div className="space-y-3">
              <p className="truncate text-sm text-stone-600">
                Hi, <span className="font-semibold text-ink-800">{user?.first_name || user?.email}</span>
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <Link to="/account" onClick={onClose} className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-center font-semibold">Profile</Link>
                <Link to="/orders" onClick={onClose} className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-center font-semibold">Orders</Link>
                <Link to="/account/addresses" onClick={onClose} className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-center font-semibold">Addresses</Link>
                <button
                  type="button"
                  onClick={async () => {
                    onClose()
                    await logout()
                    navigate('/')
                  }}
                  className="rounded-lg border border-stone-200 bg-white px-3 py-2 font-semibold text-red-700"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/login" onClick={onClose} className="rounded-lg bg-ink-900 px-3 py-2.5 text-center text-sm font-semibold text-white">Sign in</Link>
              <Link to="/register" onClick={onClose} className="rounded-lg border border-ink-800 px-3 py-2.5 text-center text-sm font-semibold">Create account</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Header() {
  const { itemCount } = useCart()
  const { count: wishCount } = useWishlist()
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navClass = (item) => ({ isActive }) => {
    const active = item.match ? location.search.includes(item.match) : isActive && !(item.to === '/products' && location.search.includes('min_discount'))
    return `relative py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
      active ? 'text-ink-900 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-ink-900' : 'text-stone-500 hover:text-ink-900'
    }`
  }

  const iconBtn = 'relative rounded-full p-2 text-stone-700 transition-colors hover:bg-stone-100 hover:text-ink-900'

  return (
    <>
      <header className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition-shadow ${scrolled ? 'border-stone-200 shadow-sm' : 'border-stone-100'}`}>
        <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[76px]">
          <Logo />
          <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
            {NAV.slice(0, 2).map((item) => (
              <NavLink key={item.label} to={item.to} end={item.end} className={navClass(item)}>
                {item.label}
              </NavLink>
            ))}
            <CollectionsMenu />
            {/* Offers link hidden (page still exists). Remove the comment to show it again.
            <NavLink to={NAV[2].to} className={navClass(NAV[2])}>
              {NAV[2].label}
            </NavLink>
            */}
            {PAGE_LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass(item)}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button type="button" className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search className="h-5 w-5" strokeWidth={1.7} />
            </button>
            <AccountMenu />
            <Link to="/wishlist" className={`${iconBtn} hidden sm:inline-flex`} aria-label={`Wishlist${wishCount ? `, ${wishCount} items` : ''}`}>
              <Heart className="h-5 w-5" strokeWidth={1.7} />
              <CountBadge count={wishCount} />
            </Link>
            <Link to="/cart" className={iconBtn} aria-label={`Shopping bag${itemCount ? `, ${itemCount} items` : ''}`}>
              <ShoppingBag className="h-5 w-5" strokeWidth={1.7} />
              <CountBadge count={itemCount} />
            </Link>
            <button type="button" className={`${iconBtn} lg:hidden`} onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </header>
      <SearchPanel open={searchOpen} onClose={closeSearch} />
      <MobileMenu key={location.key} open={menuOpen} onClose={closeMenu} />
    </>
  )
}
