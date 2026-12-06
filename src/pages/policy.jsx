import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { BUSINESS } from '../utils/business'
import { POLICIES } from '../utils/policies'

/** Renders one of the legal / policy pages from utils/policies.js. */
export default function Policy({ slug }) {
  const policy = POLICIES[slug]
  useDocumentTitle(policy.title)

  return (
    <>
      <section className="border-b border-cream-400/60 bg-cream-300/60">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow">Policies &amp; legal</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{policy.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">{policy.intro}</p>
          <p className="mt-3 text-xs text-stone-500">Last updated: {policy.updated}</p>
        </div>
      </section>

      <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-[240px_1fr] lg:gap-14">
        <nav aria-label="Policies" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {Object.entries(POLICIES).map(([key, item]) => (
              <li key={key}>
                <Link
                  to={item.path}
                  aria-current={key === slug ? 'page' : undefined}
                  className={`block rounded-lg px-3.5 py-2 text-sm transition-colors ${
                    key === slug ? 'bg-cream-300 font-semibold text-brand-700' : 'text-stone-600 hover:bg-cream-200 hover:text-ink-800'
                  }`}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <article className="min-w-0 max-w-3xl space-y-8">
          {policy.sections.map((section) => (
            <section key={section.h}>
              <h2 className="text-xl font-semibold text-ink-800">{section.h}</h2>
              {section.p?.map((text) => (
                <p key={text} className="mt-3 text-[15px] leading-[1.75] text-stone-700">
                  {text}
                </p>
              ))}
              {section.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-[1.7] text-stone-700 marker:text-brand-600">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="card space-y-2.5 bg-cream-100 p-5 text-sm text-stone-600">
            <p className="font-semibold text-ink-800">
              {BUSINESS.name} · {BUSINESS.tagline}
            </p>
            <p className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              {BUSINESS.address}
            </p>
            <p className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              <a href={BUSINESS.phoneHref} className="text-brand-700 hover:underline">
                {BUSINESS.phone}
              </a>
              <span className="text-stone-500">· {BUSINESS.hours}</span>
            </p>
            <p className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              <a href={`mailto:${BUSINESS.email}`} className="break-all text-brand-700 hover:underline">
                {BUSINESS.email}
              </a>
            </p>
            {BUSINESS.gstin && (
              <p>
                <span className="font-semibold text-ink-800">GSTIN:</span> {BUSINESS.gstin}
              </p>
            )}
          </div>
        </article>
      </div>
    </>
  )
}
