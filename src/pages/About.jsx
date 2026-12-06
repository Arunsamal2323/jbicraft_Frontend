import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Building2, Check, Globe, ImageIcon, Layers, Maximize2, ShieldCheck, Sparkles, Users, X } from 'lucide-react'
import Button from '../components/common/Button'
import { getAboutImages } from '../api/about'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

/* Photos are local files in public/images/about. A missing file shows a placeholder. */
/* Focal point per photo so faces are never cropped out of landscape cards. */
const FOCUS = { 8: '50% 12%' }

/** About-page photos live in the project: public/images/about/1.jpg … 10.jpg (see README). */
const aboutImage = (n) => `/images/about/${n}.jpg`

/** Photos uploaded in WordPress (Settings → About photos), keyed by slot. Local files are the fallback. */
const AboutImages = createContext({ urls: {}, ready: true })

const DEGREES = [
  ['M.A. in Political Science', 'Master of Arts (Pol. Sc.)'],
  ['M.A. in History', 'Master of Arts (Hist.)'],
  ['M.A. in Public Administration', 'Master of Arts (Pub. Admn.)'],
  ['LL.B.', 'Bachelor of Laws'],
  ['MBA', 'Master of Business Administration'],
  ['DNHS', 'Diploma in Nutrition and Health Science'],
]

const SERVICE = [
  [Building2, 'State leadership', 'OSD-Cum-Special Secretary to Government', 'Commerce and Transport Department, Govt. of Odisha', 'Spearheaded multimodal transport infrastructure, logistics policies, coastal shipping integration, and strategic governance initiatives for the state.', '2 Years'],
  [Globe, 'Trade & MSME', 'Director, EPM (Export Promotion & Marketing)', 'MSME Department, Govt. of Odisha', 'Championed quality standardization, export incentives, international buyer-seller connects, and market access for rural artisans and micro-enterprises.', '1.5 Years'],
  [ShieldCheck, 'Policy & governance', 'Joint Secretary to Government', 'MSME and Revenue & Disaster Management Deptt.', 'Formulated enterprise support schemes, disaster resilience strategies for rural clusters, and streamlined governance policies across MSME and Revenue sectors.', '2 Years'],
  [Users, 'Rural empowerment', 'Project Director, DRDA', 'District Rural Development Agency', 'Orchestrated grassroots economic transformation, rural livelihood programs, women Self-Help Group (SHG) enterprise creation, and village artisan clusters.', '4 Years'],
  [Award, 'Field administration', 'Sub-Collector', 'Sub-Divisional Administration', 'Led sub-divisional law, order, citizen welfare programs, and public grievances redressal across administrative jurisdictions.', '1.5 Years'],
  [Layers, 'Land & governance', 'Tahasildar', 'Revenue Administration', 'Administered land governance, rural property records, revenue administration, and grassroots community facilitation with exemplary dedication.', '8 Years'],
  [Building2, 'Grassroots foundations', 'Block Development Officer (BDO)', 'Panchayati Raj & Rural Development', 'A full decade of grassroots rural governance, poverty alleviation, rural infrastructure building, and artisan cooperative support at the block level.', '10 Years'],
]

const MILESTONES = [
  ['Heritage & culture', 'State Handicrafts Exposition', 'Odisha Craft & Cultural Heritage Exposition', 'Standing proudly by the Sun Temple Konark Chakra craft installation, celebrating the immortal legacy and artistry of Odisha master artisans.'],
  ['State summit', 'Bhubaneswar • Global Business Summit', 'Make In Odisha Conclave 2022', 'Official state business and industrial investment conclave in Bhubaneswar, representing administrative vision and enterprise growth.'],
  ['Public administration', 'Government Secretariat Chamber', 'Directorate Executive Chamber', 'Steering administrative governance and public service at his director executive desk, driving state policy and enterprise development.'],
  ['Leadership', 'Directorate Chamber Entrance', 'Director OAS (Senior Scale) Office Plaque', 'At the official Director chamber entrance beside the brass plaque of the Director, Odisha Administrative Service (Senior Scale).'],
  ['Commerce & logistics', 'Vivanta Bhubaneswar • 01 Dec 2023', 'Multimodal Logistics Summit 2023', 'Representing state commerce and transport frameworks at Vivanta Bhubaneswar, advocating seamless multimodal connectivity.'],
  ['Global trade', 'Convention Main Stage', 'National Logistics & Export Convention Dais', 'On stage with industry leaders (FIEO, Balmer Lawrie, Jindal Stainless) and maritime transport leaders guiding national freight policy.'],
  ['Export promotion', 'Delegate & Sponsor Reception', 'Trade & Export Registration Pavilion', 'Engaging with international trade delegates, export councils, and logistics stakeholders at the national convention entrance.'],
  ['Visionary patron', 'State Cultural Reception', 'State Dignitary & Cultural Patron', 'Formal portrait of Sri Dilip Kumar Sahoo reflecting a distinguished lifetime committed to public service, education, and cultural preservation.'],
  ['Sustainability', 'SAIL Green Steel Pavilion', 'Green Enterprise & Sustainable Manufacturing', 'At the SAIL Green Steel sustainability pavilion, advocating eco-friendly practices and zero-waste sustainable craft production.'],
  ['MSME & industry', 'National Food & Trade Expo', 'National MOFPI & FICCI Industry Expo', 'Leading official state delegations alongside Ministry of Food Processing Industries (MOFPI), FICCI, and international trade partners.'],
]

const CHARTER = [
  [ShieldCheck, 'Zero-middleman fair trade', 'Direct cooperative model ensuring rural master weavers and tribal Dhokra artisans receive fair, transparent earnings.'],
  [Award, 'Certified GI protection', 'Every Sambalpuri Ikat, Dhokra metal, and Pattachitra masterwork is authenticated for origin and traditional hand-craftsmanship.'],
  [Globe, 'Global market gateway', 'Leveraging decades of export promotion experience (EPM & MSME) to take authentic Indian handicrafts to global patrons.'],
  [Sparkles, 'Living tradition continuity', 'Investing in artisan apprentice guilds, natural vegetable dyes, and preservation of endangered tribal art forms.'],
]

function Pill({ icon: Icon, children }) {
  return (
    <span className="pill-badge">
      <Icon className="h-3.5 w-3.5 text-brand-600" /> {children}
    </span>
  )
}

function SectionHead({ badge, icon, title, sub }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {badge && icon ? <Pill icon={icon}>{badge}</Pill> : null}
      <h2 className="mt-5 text-3xl font-semibold md:text-4xl">{title}</h2>
      <p className="mt-3 text-stone-600">{sub}</p>
    </div>
  )
}

function Photo({ n, alt, className = '', fit = 'cover' }) {
  const { urls, ready } = useContext(AboutImages)
  const src = urls[n] || aboutImage(n)
  const [failedSrc, setFailedSrc] = useState('')
  if (!ready) return <div className={`animate-pulse bg-cream-300 ${className}`} aria-hidden="true" />
  if (failedSrc === src) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-cream-400 to-gold-200 text-gold-700 ${className}`} role="img" aria-label={alt}>
        <ImageIcon className="h-10 w-10" />
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} style={{ objectPosition: FOCUS[n] || '50% 50%' }} className={`${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`} />
}

function MomentLightbox({ index, onClose }) {
  const m = MILESTONES[index]
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="moment-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-center bg-black">
          <Photo n={index + 1} alt={m[2]} fit="contain" className="h-[38vh] w-full sm:h-[48vh] lg:h-[54vh]" />
        </div>
        <div className="overflow-y-auto p-5 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="rounded-full bg-cream-300 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-deep sm:text-[11px]">
              Moment #{index + 1} • {m[0]}
            </span>
            <button type="button" onClick={onClose} className="flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 hover:text-ink-800" aria-label="Close">
              Close <X className="h-4 w-4" />
            </button>
          </div>
          <h3 id="moment-title" className="mt-4 font-serif text-2xl font-semibold leading-tight text-ink-800 sm:text-3xl">{m[2]}</h3>
          <p className="mt-2 text-sm font-medium text-gold-700">{m[1]}</p>
          <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">{m[3]}</p>
        </div>
      </div>
    </div>
  )
}

const iconTile = 'flex h-10 w-10 items-center justify-center rounded-lg bg-cream-300 text-brand-700'

function AboutContent() {
  useDocumentTitle('About — Sri Dilip Kumar Sahoo, Founder & Chief Patron')
  const [open, setOpen] = useState(null)

  return (
    <div>
      {/* Hero */}
      <section className="hero-pattern border-b border-cream-400/60 bg-cream-300 px-4 py-16 text-center sm:px-6 md:py-24">
        <Pill icon={Sparkles}>Founder &amp; Chief Patron</Pill>
        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.12] sm:text-5xl md:mt-8 md:text-6xl">Bridging ancient heritage with visionary governance</h1>
        <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-stone-600 md:mt-6 md:text-lg">
          Guided by over three decades of distinguished public administrative service, academic excellence, and deep-rooted commitment to rural artisan empowerment in Odisha.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/products">Shop the collection</Button>
          <Button to="/contact" variant="soft">
            Contact us
          </Button>
        </div>
      </section>

      {/* Profile */}
      <section className="bg-cream-100 px-4 py-10 sm:px-6 md:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-12 rounded-3xl border border-stone-200 bg-white px-4 py-8 shadow-card sm:px-6 md:px-14 md:py-10 lg:grid-cols-[382px_1fr] lg:gap-16">
          <div className="mx-auto w-full max-w-[420px] lg:max-w-none">
            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-cream-200 shadow-lift">
              <div className="relative h-[420px] sm:h-[508px]">
                <Photo n={3} alt="Sri Dilip Kumar Sahoo seated in the Directorate executive chamber" className="h-full w-full" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-5 pb-4 pt-16 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-300">Founder &amp; Chief Patron</p>
                  <p className="mt-1 font-serif text-2xl font-semibold">Sri Dilip Kumar Sahoo</p>
                  <p className="text-sm text-stone-200">Seated in Directorate Executive Chamber</p>
                </div>
              </div>
              <ul className="space-y-3 px-5 py-5 text-sm text-stone-700">
                {['Former OSD-Cum-Special Secretary (Commerce & Transport)', 'Former Director, EPM (MSME Department)', '30+ years dedicated public service in Odisha'].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-cream-200 px-5 py-2.5 text-sm text-stone-700">
                <ShieldCheck className="h-4 w-4 text-brand-600" />
                30+ years of distinguished public service
              </span>
            </div>
          </div>

          <div>
            <p className="eyebrow !text-stone-500">The visionary behind the platform</p>
            <h2 className="mt-3 text-4xl font-semibold md:text-5xl">Sri Dilip Kumar Sahoo</h2>
            <p className="mt-3 text-sm font-medium text-brand-700">MA (Pol Sc) • MA (Hist) • MA (Pub Admn) • LLB • MBA • DNHS</p>
            <p className="mt-6 leading-[1.75] text-stone-700">
              <strong className="font-semibold text-ink-800">Sri Dilip Kumar Sahoo</strong> has dedicated his entire professional career to the socioeconomic upliftment of Odisha. As a seasoned senior officer of the Odisha Administrative Service (OAS Senior Scale), he has served in pivotal administrative, developmental, and policy formulation roles across the state government.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                ['30+ Yrs', 'Public service leadership'],
                ['7 Degrees', 'Multidisciplinary higher acumen'],
                ['100% Ethical', 'Direct artisan protection'],
              ].map(([n, t]) => (
                <div key={t} className="rounded-xl border border-stone-200 bg-cream-200 p-4">
                  <p className="text-xl font-bold text-brand-700">{n}</p>
                  <p className="mt-1 text-xs text-stone-500">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Academic */}
      <section className="border-y border-cream-400/60 bg-cream-300/60 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionHead badge="Academic excellence" icon={Users} title="Multidisciplinary higher qualifications" sub="A lifetime of scholastic dedication spanning governance, jurisprudence, management, and health science." />
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {DEGREES.map(([t, s], i) => (
              <div key={t} className="flex flex-col items-center rounded-xl border border-stone-200 bg-white px-3 py-5 text-center shadow-card">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream-300 text-xs font-semibold text-brand-700">{i + 1}</span>
                <p className="mt-3 font-serif text-[15px] font-semibold leading-tight">{t}</p>
                <p className="mt-1.5 text-[11px] text-stone-500">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service */}
      <section className="bg-cream-100 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionHead badge="Service trajectory" icon={ShieldCheck} title="Distinguished public service record" sub="A legacy of administrative leadership spanning grassroots rural development to apex state policy formation." />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICE.map(([Icon, tag, role, dept, desc, dur]) => (
              <article key={role} className="card flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className={iconTile}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-cream-300 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-700">{tag}</span>
                </div>
                <h3 className="mt-5 font-serif text-lg font-semibold leading-snug">{role}</h3>
                <p className="mt-1 text-sm text-stone-500">{dept}</p>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-stone-600">{desc}</p>
                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
                  <span className="text-stone-500">Tenure duration</span>
                  <span className="font-bold text-brand-700">{dur}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-cream-300/60 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionHead badge="10 milestone moments" icon={Sparkles} title="Leadership & milestone moments gallery" sub="A photographic retrospective honouring key leadership milestones, state conventions, and cultural preservation summits." />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MILESTONES.map(([tag, place, title, desc], i) => (
              <article key={title} className="card flex flex-col overflow-hidden">
                <button type="button" onClick={() => setOpen(i)} aria-label={`View ${title}`} className="group relative block h-[215px] overflow-hidden bg-cream-300">
                  <Photo n={i + 1} alt={title} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                    <span className="rounded-md bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{tag}</span>
                  </span>
                  <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </button>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] text-stone-500">{place}</p>
                  <h3 className="mt-1 font-serif text-[17px] font-semibold leading-snug">{title}</h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-stone-600">{desc}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-[11px]">
                    <span className="flex items-center gap-1.5 text-gold-700">
                      <Users className="h-3.5 w-3.5" />
                      Archival photo
                    </span>
                    <button type="button" onClick={() => setOpen(i)} className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-ink-800 hover:text-brand-700">
                      View details <Maximize2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Charter */}
      <section className="bg-cream-100 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow !text-stone-500">Our sacred charter</p>
            <h2 className="mt-4 text-3xl font-semibold md:text-4xl">Our guiding craft commitments</h2>
            <p className="mt-3 text-stone-600">Backed by administrative rigour, ethical transparency, and certified Geographical Indication (GI) heritage protection.</p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CHARTER.map(([Icon, t, d]) => (
              <div key={t} className="card p-6">
                <span className={iconTile}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-serif text-lg font-semibold">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-12 text-center text-sm text-stone-500">
            Questions or a custom commission in mind?{' '}
            <Link to="/contact" className="link-underline">
              Talk to our heritage desk
            </Link>
            .
          </p>
        </div>
      </section>

      {open !== null && <MomentLightbox index={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

export default function About() {
  const gallery = useAsync(({ signal }) => getAboutImages({ signal }), [])
  const value = useMemo(() => ({ urls: gallery.data || {}, ready: !gallery.loading }), [gallery.data, gallery.loading])
  return (
    <AboutImages.Provider value={value}>
      <AboutContent />
    </AboutImages.Provider>
  )
}
