import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Clock, Mail, MapPin, MessageCircle, Package, Phone, Send } from 'lucide-react'
import { sendContactMessage } from '../api/contact'
import Button from '../components/common/Button'
import { TextArea, TextField } from '../components/forms/Fields'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { BUSINESS } from '../utils/business'
import { rules } from '../utils/validators'

const FAQ = [
  ['How long does delivery take across India?', 'Standard insured delivery takes 3–5 business days across India after dispatch. See our Shipping Policy for details.'],
  ['Are all products genuine GI-tagged handcrafted creations?', 'Yes. Every piece is sourced from certified artisan clusters and ships with a Certificate of Authenticity.'],
  ['What is your return, exchange, and damage policy?', 'We offer a 7-day replacement policy. If an item arrives damaged or defective, tell us within 7 days of delivery and we will arrange a replacement or full refund. See our Return & Refund Policy.'],
  ['How do you ensure direct artisan remuneration?', 'We follow a direct cooperative model with no middlemen, so artisans receive fair, transparent earnings.'],
  ['Can I commission custom Pattachitra paintings or bulk corporate gifts?', 'Yes — send us a message or WhatsApp us with your requirements.'],
]

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '', website: '' }

const SCHEMA = {
  name: [rules.required('Full name'), rules.minLength(2, 'Name')],
  email: [rules.required('Email'), rules.email()],
  subject: [rules.maxLength(200, 'Subject')],
  message: [rules.required('Message'), rules.minLength(10, 'Message'), rules.maxLength(5000, 'Message')],
}

function InfoRow({ icon: Icon, title, children }) {
  return (
    <div className="flex gap-3.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-500/40 bg-cream-200 text-brand-700">
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink-800">{title}</p>
        <div className="mt-1 space-y-0.5 text-sm leading-relaxed text-stone-600 [&_a]:break-words [&_a]:text-brand-700 [&_a:hover]:underline">{children}</div>
      </div>
    </div>
  )
}

export default function Contact() {
  useDocumentTitle('Contact us')
  const toast = useToast()
  const { user, isAuthenticated } = useAuth()
  const form = useForm(EMPTY, SCHEMA)
  const { setValues } = form

  // Pre-fill from the signed-in account (only fields the visitor hasn't typed yet).
  useEffect(() => {
    if (!isAuthenticated || !user) return
    setValues((v) => ({
      ...v,
      name: v.name || user.full_name || [user.first_name, user.last_name].filter(Boolean).join(' '),
      email: v.email || user.email || '',
      phone: v.phone || user.mobile_number || '',
    }))
  }, [isAuthenticated, user, setValues])

  const submit = form.handleSubmit(async (values) => {
    const { message } = await sendContactMessage({ ...values, name: values.name.trim(), email: values.email.trim() })
    toast.success(message || 'Thank you! Your inquiry has been received.')
    form.reset({ ...EMPTY, name: values.name, email: values.email, phone: values.phone })
  })

  return (
    <>
      <section className="border-b border-cream-400/60 bg-cream-300/60">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow">Customer care &amp; heritage desk</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">We&apos;re here to assist you</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
            Official customer care, custom artisan commissions and enterprise correspondence for {BUSINESS.name} — a handcrafted heritage atelier.
          </p>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        <div className="card flex flex-col gap-4 bg-cream-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 shadow-card">
              <Package className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <div>
              <p className="font-semibold text-ink-800">Track your shipment</p>
              <p className="text-sm text-stone-600">Live status, courier and tracking number for every order are in My Orders.</p>
            </div>
          </div>
          <Button to="/orders" variant="dark" className="shrink-0">
            Go to my orders
          </Button>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <form onSubmit={submit} noValidate className="card space-y-5 p-5 sm:p-8">
            <div>
              <h2 className="text-2xl font-semibold">Send us a message</h2>
              <p className="mt-1.5 text-sm text-stone-500">Inquiries go straight to our customer support desk. We usually reply within one business day.</p>
            </div>

            {form.formError && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {form.formError}
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Full name" required autoComplete="name" placeholder="Your name" {...form.bind('name')} />
              <TextField label="Email address" required type="email" autoComplete="email" placeholder="you@example.com" {...form.bind('email')} />
              <TextField label="Phone number" type="tel" autoComplete="tel" placeholder="Optional" {...form.bind('phone')} />
              <TextField label="Subject" placeholder="e.g. Custom Pattachitra order" {...form.bind('subject')} />
            </div>
            <TextArea label="Message" required rows={6} placeholder="How can we help?" {...form.bind('message')} />

            {/* Honeypot — hidden from people, tempting for bots. */}
            <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
              <label>
                Website
                <input type="text" tabIndex={-1} autoComplete="off" name="website" value={form.values.website} onChange={(e) => form.setField('website', e.target.value)} />
              </label>
            </div>

            <Button type="submit" size="lg" loading={form.submitting}>
              <Send className="h-4 w-4" /> {form.submitting ? 'Sending…' : 'Submit inquiry'}
            </Button>
          </form>

          <aside className="card h-fit space-y-6 bg-cream-100 p-5 sm:p-8">
            <p className="eyebrow">Business details</p>
            <div>
              <h2 className="text-3xl font-semibold">{BUSINESS.name}</h2>
              <p className="mt-1 text-sm text-stone-500">{BUSINESS.tagline}</p>
            </div>
            <InfoRow icon={MapPin} title="Registered office & principal place of business">
              <p>{BUSINESS.address}</p>
            </InfoRow>
            <InfoRow icon={Phone} title="Official telephone & hotline">
              <p>
                <a href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>
              </p>
              <p className="flex items-center gap-1.5 text-stone-500">
                <Clock className="h-3.5 w-3.5" /> {BUSINESS.hours}
              </p>
            </InfoRow>
            <InfoRow icon={Mail} title="Official correspondence email">
              <p>
                <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
              </p>
            </InfoRow>
            <a
              href={BUSINESS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-lg bg-ink-900 text-sm font-semibold text-white transition-colors hover:bg-ink-700"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp ({BUSINESS.phone})
            </a>
          </aside>
        </div>

        <section className="mt-16" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-3xl font-semibold">
            Frequently asked questions
          </h2>
          <div className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink-800 [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm text-stone-500">
            Looking for something to buy instead?{' '}
            <Link to="/products" className="link-underline">
              Browse the collection
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  )
}
