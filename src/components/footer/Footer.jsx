import { Link } from 'react-router-dom'
import { Heart, RotateCcw, ShieldCheck, Truck, FileText } from 'lucide-react'
import { useCatalog } from '../../hooks/useCatalog'
import { BUSINESS } from '../../utils/business'
import { STORE_NAME } from '../../utils/constants'
import { POLICY_LINKS } from '../../utils/policies'
import { Logo } from '../navbar/Header'

const PROMISES = [
  { icon: ShieldCheck, title: 'Authentic craft', text: 'Sourced directly from artisan clusters' },
  { icon: Truck, title: 'Insured shipping', text: 'Tracked delivery across India' },
  { icon: RotateCcw, title: 'Easy returns', text: 'Hassle-free returns on eligible orders' },
  { icon: Heart, title: 'Fair trade', text: 'Supporting generational master artisans' },
]

export default function Footer() {
  const { tree } = useCatalog()
  const year = new Date().getFullYear()
  const col = 'mb-4 font-serif text-sm font-semibold uppercase tracking-[0.14em] text-white'
  const linkCls = 'text-[13px] text-stone-400 transition-colors hover:text-gold-300'

  return (
    <footer className="mt-auto bg-ink-900 text-stone-300">
      <div className="border-b border-white/5">
        <div className="container-page grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-500/30 text-gold-300">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="text-xs text-stone-400">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400">Handcrafted Heritage Atelier</p>
          <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-stone-400">
            Safeguarding India&apos;s traditional craft forms through authentic materials, transparent fair trade and direct artisan
            patronage. Every piece carries the story of the hands that made it.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 text-xs text-stone-500">
            <ShieldCheck className="h-4 w-4 text-gold-500" /> Secure payments · GST invoices on every order
          </p>
          <address className="mt-5 space-y-1.5 text-[12px] not-italic leading-relaxed text-stone-400">
            <p className="font-semibold text-stone-200">{BUSINESS.tagline}</p>
            <p>{BUSINESS.address}</p>
            <p>
              <a href={BUSINESS.phoneHref} className="hover:text-gold-300">
                {BUSINESS.phone}
              </a>{' '}
              · {BUSINESS.hours}
            </p>
            <p>
              <a href={`mailto:${BUSINESS.email}`} className="break-all hover:text-gold-300">
                {BUSINESS.email}
              </a>
            </p>
            {BUSINESS.gstin && <p className="text-stone-400">GSTIN: {BUSINESS.gstin}</p>}
            <p className="text-stone-400">Udyam number : UDYAM-OD-07-0122585</p>

            <div className="flex flex-col sm:flex-row items-center justify-start gap-4 py-6 border-t border-gray-800 mt-6">
              <a
                href="/certificates/iec.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-emerald-400 bg-emerald-950/40 rounded-lg hover:bg-emerald-900/50 transition-colors border border-emerald-800/50 shadow-sm"
              >
                <FileText className="w-4 h-4" />
                View our IEC certificate
              </a>
            </div>
            {/* --- END OF CERTIFICATE LINKS --- */}
          </address>
        </div>

        <div>
          <h2 className={col}>Collections</h2>
          <ul className="space-y-2.5">
            {tree.slice(0, 6).map((cat) => (
              <li key={cat.slug}>
                <Link to={`/products?category=${cat.slug}`} className={linkCls}>
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/products" className={linkCls}>
                All treasures
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className={col}>Discover</h2>
          <ul className="space-y-2.5">
            <li><Link to="/products?is_bestseller=true" className={linkCls}>Best sellers</Link></li>
            <li><Link to="/products?is_new_arrival=true&sort=newest" className={linkCls}>New arrivals</Link></li>
            <li><Link to="/products?is_featured=true" className={linkCls}>Featured pieces</Link></li>
            {/* <li><Link to="/products?sort=discount&min_discount=10" className={linkCls}>Offers &amp; deals</Link></li> */}
            <li><Link to="/products?sort=rating&min_rating=4" className={linkCls}>Top rated</Link></li>
          </ul>
        </div>

        <div>
          <h2 className={col}>Patron care</h2>
          <ul className="space-y-2.5">
            <li><Link to="/account" className={linkCls}>My account</Link></li>
            <li><Link to="/orders" className={linkCls}>Track orders</Link></li>
            <li><Link to="/wishlist" className={linkCls}>Wishlist</Link></li>
            <li><Link to="/account/addresses" className={linkCls}>Saved addresses</Link></li>
            <li><Link to="/cart" className={linkCls}>Shopping bag</Link></li>
            <li><Link to="/about" className={linkCls}>About us</Link></li>
            <li><Link to="/contact" className={linkCls}>Contact us</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <nav aria-label="Policies" className="container-page flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-6 text-[12px]">
          {POLICY_LINKS.map((item) => (
            <Link key={item.path} to={item.path} className={linkCls}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-[11px] text-stone-500 sm:flex-row">
          <p>
            © {year} {STORE_NAME}. All rights reserved. Handcrafted with reverence.
          </p>
          <p>
            <a
              href="https://www.aksglobaltech.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold tracking-wider text-stone-400 transition-colors hover:text-gold-300"
            >
              POWERED BY AKS GLOBALTECH
            </a>
          </p>
          <p className="flex items-center gap-1.5">
            Made with <Heart className="h-3 w-3 fill-brand-500 text-brand-500" aria-label="love" /> for India&apos;s artisan heritage
          </p>
        </div>
      </div>
    </footer>
  )
}