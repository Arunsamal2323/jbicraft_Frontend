import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SmartImage from '../common/SmartImage'

/** images: [{id, image, alt_text}] — thumbnails + main image with keyboard/arrow navigation. */
export default function ProductGallery({ images, name, badges }) {
  const list = images?.length ? images : [{ id: 'placeholder', image: null, alt_text: name }]
  const [state, setState] = useState({ key: '', index: 0 })
  const key = list.map((i) => i.id).join(',')
  const index = state.key === key ? Math.min(state.index, list.length - 1) : 0
  const select = (i) => setState({ key, index: (i + list.length) % list.length })
  const current = list[index]

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-4">
      {list.length > 1 && (
        <div className="scrollbar-none flex gap-2.5 overflow-x-auto lg:max-h-[600px] lg:w-20 lg:flex-col lg:overflow-y-auto" role="tablist" aria-label="Product images">
          {list.map((img, i) => (
            <button
              key={img.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show image ${i + 1}`}
              onClick={() => select(i)}
              className={`shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                i === index ? 'border-brand-600 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <SmartImage src={img.image} alt="" label={name} className="h-20 w-16 lg:h-24 lg:w-20" />
            </button>
          ))}
        </div>
      )}
      <div className="relative flex-1 overflow-hidden rounded-lg border border-stone-200 bg-cream-200">
        <SmartImage
          src={current.image}
          alt={current.alt_text || name}
          label={name}
          eager
          className="aspect-[4/5] w-full"
          imgClassName="object-cover"
        />
        {badges && <div className="absolute left-3 top-3 flex flex-col items-start gap-2">{badges}</div>}
        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => select(index - 1)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow transition hover:bg-white"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => select(index + 1)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow transition hover:bg-white"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-ink-900/70 px-2.5 py-1 text-[11px] font-semibold text-white">
              {index + 1} / {list.length}
            </span>
          </>
        )}
      </div>
    </div>
  )
}
