export default function SectionHeading({ eyebrow, title, description, align = 'left', action, as: Tag = 'h2' }) {
  const centered = align === 'center'
  return (
    <div className={`mb-8 flex flex-col gap-4 sm:mb-10 ${centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'}`}>
      <div className={centered ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow &&
          (centered ? (
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-stone-600">{eyebrow}</p>
          ) : (
            <span className="pill-badge mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" aria-hidden="true" />
              {eyebrow}
            </span>
          ))}
        <Tag className={`font-semibold tracking-tight text-ink-800 ${centered ? 'text-3xl sm:text-[2.6rem]' : 'text-2xl sm:text-[2rem]'}`}>{title}</Tag>
        {description && <p className="mt-2 text-sm leading-relaxed text-stone-500 sm:text-[15px]">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
