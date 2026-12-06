import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Store } from 'lucide-react'
import { getBanners } from '../api/banners'
import { getBrands, getProductFacets, getProducts } from '../api/products'
import { buttonClasses } from '../components/common/buttonStyles'
import SectionHeading from '../components/common/SectionHeading'
import SmartImage from '../components/common/SmartImage'
import { EmptyState, ErrorState } from '../components/common/States'
import { ProductGrid } from '../components/product/ProductCard'
import { useAsync } from '../hooks/useAsync'
import { useCatalog } from '../hooks/useCatalog'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { mediaUrl } from '../utils/media'
import { BANNERS } from '../config/banners'

const DEFAULT_HERO = { line1: 'Handcrafted Heritage,', line2: 'Made for Every Home', badge: 'Heritage • Quality • Trust' }

// Slide copy is matched to each collection by keyword; unknown collections use the default copy.
const HERO_COPY = [
  { match: /loom|textile|saree|silk|weav/i, line1: 'Woven by Masters,', line2: 'Treasured for Generations', badge: 'Handloom • Silk • Ikat' },
  { match: /metal|brass|dhokra|bronze/i, line1: 'Ancient Metal Craft,', line2: 'Cast by Hand Today', badge: 'Dhokra • Brass • Bell Metal' },
  { match: /jewel|ornament/i, line1: 'Adornments of Heritage,', line2: 'Crafted to Be Cherished', badge: 'Tribal • Lac • Brass' },
  { match: /fibre|fiber|grass|jute|bamboo/i, line1: 'Natural Fibres,', line2: 'Sustainable Artistry', badge: 'Golden Grass • Jute • Sabai' },
  { match: /stone|wood|carv/i, line1: 'Carved by Tradition,', line2: 'Shaped by Devotion', badge: 'Stone • Wood • Sculpture' },
  { match: /paint|art|chitra/i, line1: 'Stories in Colour,', line2: 'Painted by Hand', badge: 'Pattachitra • Palm Leaf' },
]

/** True only if the URL really serves an image (an SPA host answers 200 + HTML for missing files). */
async function imageExists(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' })
    return res.ok && (res.headers.get('content-type') || '').startsWith('image/')
  } catch {
    return false
  }
}

/** Local fallback: keeps only the banners from src/config/banners.js whose image files exist. */
function useLocalBanners(list, enabled) {
  const [state, setState] = useState({ ready: false, items: [] })
  useEffect(() => {
    if (!enabled) return undefined
    let live = true
    Promise.all(
      list.map(async (b) => {
        if (!(await imageExists(b.image))) return null
        return { ...b, mobile: b.mobile && (await imageExists(b.mobile)) ? b.mobile : '' }
      }),
    ).then((items) => live && setState({ ready: true, items: items.filter(Boolean) }))
    return () => {
      live = false
    }
  }, [list, enabled])
  return state
}

/** Used when there are more uploaded banners than collection slides. */
const FALLBACK_SLIDE = { ...DEFAULT_HERO, to: '/products', cta: 'Shop now' }

const heroButtonClass =
  'mt-9 inline-flex h-14 items-center gap-6 rounded-full border border-white/50 bg-[#12141a]/80 px-8 text-xs font-bold uppercase tracking-[0.22em] text-white shadow-2xl backdrop-blur transition-all hover:-translate-y-0.5 hover:border-gold-300'

function HeroButton({ to, label }) {
  const content = (
    <>
      {label} <ArrowRight className="h-4 w-4" />
    </>
  )
  return /^https?:\/\//i.test(to) ? (
    <a href={to} className={heroButtonClass} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <Link to={to} className={heroButtonClass}>
      {content}
    </Link>
  )
}

function Hero({ slides }) {
  const [index, setIndex] = useState(0)
  const count = slides.length

  useEffect(() => {
    if (count < 2) return undefined
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), 6500)
    return () => window.clearInterval(id)
  }, [count])

  const slide = slides[index % count] || slides[0]
  const go = (delta) => setIndex((i) => (i + delta + count) % count)

  return (
    <section className="relative isolate overflow-hidden bg-[#141210]" aria-roledescription="carousel" aria-label="Featured collections">
      {slides.map((s, i) => (
        <div key={s.key} className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`} aria-hidden={i !== index}>
          {s.image ? (
            <picture className="block h-full w-full">
              {s.imageMobile && <source media="(max-width: 640px)" srcSet={s.imageMobile} />}
              <img
                src={s.image}
                alt={s.alt || ''}
                className={`h-full w-full object-cover ${s.plain ? '' : 'brightness-[0.62]'}`}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                decoding="async"
              />
            </picture>
          ) : (
            <div className="hero-pattern h-full w-full bg-gradient-to-br from-[#2b1a10] via-[#1c130d] to-[#3a1d0c]" />
          )}
        </div>
      ))}
      {!slide.plain && <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/60" aria-hidden="true" />}

      <div className="container-page relative flex min-h-[520px] flex-col items-center justify-center py-20 text-center sm:min-h-[600px] lg:min-h-[640px]">
        {slide.badge && (
          <span key={`b-${index}`} className="animate-slide-up rounded-full border border-gold-500/70 bg-black/70 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-gold-300 backdrop-blur sm:text-[11px]">
            {slide.badge}
          </span>
        )}
        {slide.line1 || slide.line2 ? (
          <h1 key={`h-${index}`} className="mt-6 animate-slide-up font-serif text-[2.6rem] font-bold leading-[1.08] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
            {slide.line1}
            {slide.line2 && <span className="mt-1 block text-gold-200">{slide.line2}</span>}
          </h1>
        ) : (
          <h1 className="sr-only">{slide.alt || 'Featured collection'}</h1>
        )}
        {slide.caption && <p className="mt-5 max-w-xl text-sm text-stone-200 sm:text-base">{slide.caption}</p>}
        {slide.cta && <HeroButton to={slide.to} label={slide.cta} />}

        {count > 1 && (
          <div className="mt-10 flex items-center gap-2" role="tablist" aria-label="Choose slide">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${i === index ? 'w-8 bg-gold-300' : 'w-2 bg-white/50 hover:bg-white/80'}`}
              />
            ))}
          </div>
        )}

        {!slide.plain && (
          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border-2 border-gold-500 bg-cream-50 px-5 py-2 text-[11px] font-semibold text-ink-800 shadow-2xl sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-brand-600" aria-hidden="true" />
            Generational master artisans
            <span className="text-brand-600" aria-hidden="true">•</span>
            Authentic, certified craft
          </div>
        )}
      </div>

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur transition hover:bg-black/60 sm:flex" aria-label="Previous slide">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(1)} className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur transition hover:bg-black/60 sm:flex" aria-label="Next slide">
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </section>
  )
}

/** "Explore by category" — pill tabs with live counts and an 8-product grid. */
function CategoryExplorer({ tree, counts, total }) {
  const [active, setActive] = useState('')
  const { data, loading, error, reload } = useAsync(
    ({ signal }) => getProducts({ category: active || undefined, page_size: 8, sort: active ? 'popularity' : undefined }, { signal }),
    [active],
  )
  const products = data?.results || []

  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeading
        eyebrow="Available crafts & categories"
        title="Explore Heritage by Category"
        description="Discover master art pieces across certified craft clusters. Select any category or browse our featured mixed showcase."
      />
      <div className="scrollbar-none -mx-4 mb-8 flex gap-2.5 overflow-x-auto border-b border-stone-100 px-4 pb-5 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by category">
        {[{ slug: '', name: 'All Crafts', count: total }, ...tree.map((c) => ({ ...c, count: counts[c.slug] || 0 }))].map((cat) => {
          const isActive = active === cat.slug
          return (
            <button
              key={cat.slug || 'all'}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(cat.slug)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-all ${
                isActive ? 'border-indigo-deep bg-indigo-deep text-white shadow-md' : 'border-stone-200 bg-cream-100 text-stone-700 hover:border-gold-500'
              }`}
            >
              {cat.name}
              <span className={`rounded-full px-1.5 py-px text-[10px] ${isActive ? 'bg-white/20' : 'bg-stone-200/80 text-stone-600'}`}>{cat.count ?? 0}</span>
            </button>
          )
        })}
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !loading && !products.length ? (
        <EmptyState compact icon={Store} title="No pieces here yet" description="New treasures are added regularly — check back soon or explore another category." />
      ) : (
        <div className={loading && products.length ? 'opacity-60 transition-opacity' : ''}>
          <ProductGrid products={products} loading={loading} />
        </div>
      )}

      <div className="mt-10 flex justify-end">
        <Link to={active ? `/products?category=${active}` : '/products'} className={buttonClasses({ variant: 'soft', size: 'md', className: 'uppercase tracking-[0.14em] text-[11px]' })}>
          View all products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}

function ProductShelf({ eyebrow, title, description, params, cta, ctaTo, tone = 'white' }) {
  const { data, loading, error } = useAsync(({ signal }) => getProducts({ page_size: 4, ...params }, { signal }), [JSON.stringify(params)])
  const products = data?.results || []
  if (error || (!loading && !products.length)) return null
  return (
    <section className={tone === 'cream' ? 'bg-cream-100' : ''}>
      <div className="container-page py-16 sm:py-20">
        <SectionHeading align="center" eyebrow={eyebrow} title={title} description={description} />
        <ProductGrid products={products} loading={loading} skeletonCount={4} />
        {cta && (
          <div className="mt-12 flex justify-center">
            <Link to={ctaTo} className={buttonClasses({ variant: 'outline', size: 'lg', className: 'rounded-none px-10 text-[11px] uppercase tracking-[0.2em]' })}>
              {cta}
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

function DealsBand() {
  const { data, loading } = useAsync(({ signal }) => getProducts({ min_discount: 15, sort: 'discount', page_size: 4, in_stock: true }, { signal }), [])
  const products = data?.results || []
  if (!loading && !products.length) return null
  const maxOff = Math.max(0, ...products.map((p) => Math.round(Number(p.discount_percent) || 0)))
  return (
    <section className="bg-[#1d1611] text-white">
      <div className="hero-pattern">
        <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-[340px_1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-300">
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5" /> Festive heritage offers
            </p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Up to <span className="text-gold-200">{maxOff || 'great'}% off</span> on artisan favourites
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-300">
              Limited-time savings on handwoven textiles, metal craft and more — every purchase directly supports the artisan family that made it.
            </p>
            <Link to="/products?sort=discount&min_discount=10" className={buttonClasses({ variant: 'primary', size: 'lg', className: 'mt-8 uppercase tracking-[0.16em] text-xs' })}>
              Shop all offers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="rounded-2xl bg-white p-4 text-ink-800 sm:p-6 [&_article]:text-ink-800">
            <ProductGrid products={products} loading={loading} skeletonCount={4} columns="grid-cols-2 xl:grid-cols-4" />
          </div>
        </div>
      </div>
    </section>
  )
}

function CategoryTiles({ tree }) {
  if (!tree.length) return null
  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeading
        eyebrow="Craft clusters"
        title="Shop by Collection"
        description="Each collection celebrates a distinct craft lineage, its materials and the communities that keep it alive."
        action={
          <Link to="/products" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand-700 hover:text-brand-800">
            All collections <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
        {tree.slice(0, 9).map((cat) => (
          <Link
            key={cat.slug}
            to={`/products?category=${cat.slug}`}
            className="group relative overflow-hidden rounded-xl"
          >
            <SmartImage src={cat.image} alt="" label={cat.name} className="aspect-[4/3] w-full" imgClassName="object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <h3 className="font-serif text-lg text-white sm:text-2xl">{cat.name}</h3>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-200">
                {cat.children?.length ? `${cat.children.length} sub-collections` : 'Explore'} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Stats({ total, collections, guilds }) {
  const items = [
    { value: total, label: 'Handcrafted pieces', text: 'Curated from artisan clusters' },
    { value: collections, label: 'Craft collections', text: 'Distinct heritage traditions' },
    { value: guilds, label: 'Artisan guilds', text: 'Brands and master workshops' },
    { value: '100%', label: 'Authentic', text: 'Sourced directly, no middlemen' },
  ]
  return (
    <section className="border-y border-stone-200/70 bg-cream-100">
      <div className="container-page grid grid-cols-2 gap-4 py-12 sm:gap-6 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-xl border border-gold-500/25 bg-[#f6ecdf] px-4 py-6 text-center">
            <p className="font-serif text-3xl text-ink-800 sm:text-4xl">{item.value ?? '—'}</p>
            <p className="mt-1 text-sm font-bold text-ink-800">{item.label}</p>
            <p className="mt-1 text-xs text-stone-500">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  useDocumentTitle()
  const { tree, flat } = useCatalog()
  const facets = useAsync(({ signal }) => getProductFacets({}, { signal }), [])
  const brands = useAsync(({ signal }) => getBrands({ page_size: 1 }, { signal }), [])
  // Banner sources, in priority order: 1) WordPress admin → Banners, 2) local files, 3) category images.
  const wpBanners = useAsync(({ signal }) => getBanners({ signal }), [])
  const wpList = useMemo(() => (Array.isArray(wpBanners.data) ? wpBanners.data : []), [wpBanners.data])
  const local = useLocalBanners(BANNERS, !wpBanners.loading && wpList.length === 0)

  // Roll leaf-category facet counts up to their top-level collection.
  const counts = useMemo(() => {
    const result = {}
    const bySlug = new Map(flat.map((c) => [c.slug, c]))
    ;(facets.data?.categories || []).forEach(({ slug, count }) => {
      let node = bySlug.get(slug)
      while (node?.parentSlug) node = bySlug.get(node.parentSlug)
      if (node) result[node.slug] = (result[node.slug] || 0) + count
    })
    return result
  }, [facets.data, flat])

  // Hero slides = the original design (text, caption pill, button) for each collection.
  const collectionSlides = useMemo(() => {
    const base = tree.length ? tree.slice(0, 4) : [null]
    return base.map((cat, i) => ({
      key: cat?.slug || `slide-${i}`,
      ...(i === 0 ? DEFAULT_HERO : HERO_COPY.find((c) => c.match.test(cat?.name || '')) || DEFAULT_HERO),
      image: mediaUrl(cat?.image),
      to: cat ? `/products?category=${cat.slug}` : '/products',
      cta: cat ? `Shop ${cat.name}` : 'Shop now',
    }))
  }, [tree])

  // Uploaded banner images (WordPress first, then local files). They ONLY replace the background image:
  // the slide keeps its text, caption, button and overlay. Optional text typed on a banner overrides the standard text.
  const bannerImages = useMemo(() => {
    if (wpList.length) {
      return wpList.map((b) => ({ key: `wp-${b.id}`, image: b.image, mobile: b.image_mobile || '', alt: b.alt || b.title, text: { ...b, to: b.link } }))
    }
    return local.items.map((b, i) => ({ key: `local-${i}`, image: b.image, mobile: b.mobile || '', alt: b.alt, text: b }))
  }, [wpList, local.items])

  const slides = useMemo(() => {
    if (wpBanners.loading || (!wpList.length && !local.ready)) return [{ key: 'loading', plain: true }] // avoids a flash of other slides
    if (!bannerImages.length) return collectionSlides // no uploaded banner anywhere → collection images as before
    return bannerImages.map((b, i) => {
      const base = collectionSlides[i] || FALLBACK_SLIDE
      const t = b.text
      const ownHeadline = Boolean(t.line1 || t.line2)
      return {
        ...base,
        key: b.key,
        badge: t.badge || base.badge,
        line1: ownHeadline ? t.line1 : base.line1,
        line2: ownHeadline ? t.line2 : base.line2,
        caption: t.caption || base.caption,
        cta: t.cta || base.cta,
        to: t.to || base.to,
        image: b.image,
        imageMobile: b.mobile,
        alt: b.alt,
      }
    })
  }, [wpBanners.loading, wpList.length, local.ready, bannerImages, collectionSlides])

  return (
    <>
      <Hero slides={slides} />
      <CategoryExplorer tree={tree} counts={counts} total={facets.data?.total ?? 0} />
      <ProductShelf
        eyebrow="Most loved"
        title="Best Sellers"
        description="Our most treasured pieces — authentic craftsmanship chosen again and again by patrons."
        params={{ is_bestseller: true, sort: 'popularity' }}
        cta="Explore complete collection"
        ctaTo="/products?is_bestseller=true"
        tone="cream"
      />
      <DealsBand />
      <CategoryTiles tree={tree} />
      <ProductShelf
        eyebrow="Fresh from the looms"
        title="New Arrivals"
        description="The latest additions from our artisan partners."
        params={{ is_new_arrival: true, sort: 'newest' }}
        cta="See what's new"
        ctaTo="/products?is_new_arrival=true&sort=newest"
      />
      <ProductShelf
        eyebrow="Trending now"
        title="Top Rated by Patrons"
        description="Highly rated pieces that patrons can't stop talking about."
        params={{ sort: 'rating', min_rating: 4 }}
        cta="Shop top rated"
        ctaTo="/products?sort=rating&min_rating=4"
        tone="cream"
      />
      <Stats total={facets.data?.total} collections={flat.length || undefined} guilds={brands.data?.count} />
      <section className="container-page py-16">
        <div className="hero-pattern flex flex-col items-start justify-between gap-6 rounded-2xl border border-gold-500/30 bg-gradient-to-br from-cream-100 to-[#f3e7d6] p-8 sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">The artisan promise</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">Preserving Ancient Crafts, Enriching Generational Hands</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Every creation supports master craft families. No commercial factories, no synthetic substitutes — only authentic, handmade heritage.
            </p>
          </div>
          <Link to="/products" className={buttonClasses({ variant: 'dark', size: 'lg', className: 'shrink-0 rounded-none px-10 text-[11px] uppercase tracking-[0.2em]' })}>
            Explore all collections
          </Link>
        </div>
      </section>
    </>
  )
}
