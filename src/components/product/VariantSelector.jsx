import { Check } from 'lucide-react'

/**
 * Build attribute groups from variants:
 * [{slug, name, values: [{slug, value, color_code}]}] in first-seen order.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function variantGroups(variants = []) {
  const groups = new Map()
  variants.forEach((variant) =>
    (variant.attributes || []).forEach((attr) => {
      if (!groups.has(attr.attribute_slug)) groups.set(attr.attribute_slug, { slug: attr.attribute_slug, name: attr.attribute, values: new Map() })
      const group = groups.get(attr.attribute_slug)
      if (!group.values.has(attr.value_slug)) group.values.set(attr.value_slug, { slug: attr.value_slug, value: attr.value, color_code: attr.color_code })
    }),
  )
  return [...groups.values()].map((g) => ({ ...g, values: [...g.values.values()] }))
}

// eslint-disable-next-line react-refresh/only-export-components
export function selectionFor(variant) {
  const result = {}
  ;(variant?.attributes || []).forEach((a) => {
    result[a.attribute_slug] = a.value_slug
  })
  return result
}

// eslint-disable-next-line react-refresh/only-export-components
export function findVariant(variants, selection) {
  const keys = Object.keys(selection)
  if (!keys.length) return null
  return (
    variants.find((v) => {
      const sel = selectionFor(v)
      return Object.keys(sel).length === keys.length && keys.every((k) => sel[k] === selection[k])
    }) || null
  )
}

/** Variant picker: attribute swatches/chips, or a plain list when variants have no attributes. */
export default function VariantSelector({ variants, selectedId, onSelect }) {
  const groups = variantGroups(variants)
  const selected = variants.find((v) => v.id === selectedId) || null

  if (!groups.length) {
    return (
      <fieldset>
        <legend className="mb-2.5 text-xs font-bold uppercase tracking-[0.14em] text-stone-700">Choose an option</legend>
        <div className="flex flex-wrap gap-2">
          {variants.map((v) => (
            <OptionChip key={v.id} active={v.id === selectedId} disabled={!v.in_stock} onClick={() => onSelect(v)} label={v.name || v.sku} />
          ))}
        </div>
      </fieldset>
    )
  }

  const selection = selectionFor(selected)

  const pick = (groupSlug, valueSlug) => {
    const desired = { ...selection, [groupSlug]: valueSlug }
    // Exact match first, then the best in-stock variant that keeps the chosen value.
    const exact = findVariant(variants, desired)
    if (exact) return onSelect(exact)
    const candidates = variants.filter((v) => selectionFor(v)[groupSlug] === valueSlug)
    const best = candidates.find((v) => v.in_stock) || candidates[0]
    if (best) onSelect(best)
  }

  return (
    <div className="space-y-5">
      {groups.map((group) => {
        const current = selection[group.slug]
        const currentLabel = group.values.find((v) => v.slug === current)?.value
        return (
          <fieldset key={group.slug}>
            <legend className="mb-2.5 text-xs font-bold uppercase tracking-[0.14em] text-stone-700">
              {group.name}
              {currentLabel && <span className="ml-2 font-semibold normal-case tracking-normal text-stone-500">{currentLabel}</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {group.values.map((value) => {
                const match = findVariant(variants, { ...selection, [group.slug]: value.slug })
                const exists = variants.some((v) => selectionFor(v)[group.slug] === value.slug)
                const unavailable = match ? !match.in_stock : !exists
                if (value.color_code) {
                  return (
                    <button
                      key={value.slug}
                      type="button"
                      onClick={() => pick(group.slug, value.slug)}
                      aria-pressed={current === value.slug}
                      aria-label={`${value.value}${unavailable ? ' (unavailable)' : ''}`}
                      title={value.value}
                      className={`relative h-9 w-9 rounded-full border-2 transition-all ${
                        current === value.slug ? 'border-indigo-deep ring-2 ring-indigo-deep/20' : 'border-stone-200 hover:border-stone-400'
                      } ${unavailable ? 'opacity-40' : ''}`}
                      style={{ backgroundColor: value.color_code }}
                    >
                      {current === value.slug && <Check className="absolute inset-0 m-auto h-4 w-4 text-white mix-blend-difference" />}
                    </button>
                  )
                }
                return (
                  <OptionChip
                    key={value.slug}
                    active={current === value.slug}
                    unavailable={unavailable}
                    onClick={() => pick(group.slug, value.slug)}
                    label={value.value}
                  />
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}

function OptionChip({ active, disabled, unavailable, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`min-w-12 rounded-lg border px-4 py-2 text-sm font-semibold transition-all disabled:cursor-not-allowed ${
        active
          ? 'border-indigo-deep bg-indigo-deep text-white shadow-sm'
          : 'border-stone-300 bg-white text-stone-700 hover:border-stone-500'
      } ${unavailable || disabled ? 'line-through decoration-stone-400 opacity-50' : ''}`}
    >
      {label}
    </button>
  )
}
