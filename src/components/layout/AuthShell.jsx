import { BadgeCheck, HandHeart, Truck } from 'lucide-react'
import { STORE_NAME } from '../../utils/constants'

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="container-page grid min-h-[calc(100vh-180px)] items-stretch gap-0 py-8 sm:py-12 lg:grid-cols-2">
      <div className="hero-pattern relative hidden overflow-hidden rounded-l-2xl bg-gradient-to-br from-[#2b1a10] via-[#1c130d] to-[#3a1d0c] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-300">{STORE_NAME} atelier</p>
          <h2 className="mt-5 font-serif text-4xl leading-tight text-white">
            Every piece carries
            <span className="block text-gold-200">the story of its maker.</span>
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-300">
            Join our community of patrons supporting generational artisans with every purchase.
          </p>
        </div>
        <ul className="space-y-4 text-sm text-stone-200">
          <li className="flex items-center gap-3">
            <BadgeCheck className="h-5 w-5 text-gold-300" /> Authentic, certified handcrafted pieces
          </li>
          <li className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-gold-300" /> Track every order from loom to doorstep
          </li>
          <li className="flex items-center gap-3">
            <HandHeart className="h-5 w-5 text-gold-300" /> Fair wages for master artisans
          </li>
        </ul>
      </div>
      <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white px-5 py-10 shadow-card sm:px-10 lg:rounded-l-none lg:border-l-0">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-stone-500">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 border-t border-stone-100 pt-6 text-center text-sm text-stone-600">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
