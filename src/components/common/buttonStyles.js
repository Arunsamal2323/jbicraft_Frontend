const VARIANTS = {
  primary:
    'bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 text-white shadow-sm hover:from-brand-600 hover:via-brand-700 hover:to-brand-800 hover:shadow-[0_4px_18px_rgba(200,80,24,0.35)]',
  dark: 'bg-ink-900 text-white hover:bg-ink-700',
  indigo: 'bg-indigo-deep text-white hover:bg-[#172f73]',
  outline: 'border border-ink-800/80 bg-white text-ink-800 hover:bg-ink-900 hover:text-white',
  'outline-indigo': 'border-2 border-indigo-deep bg-white text-indigo-deep hover:bg-indigo-deep hover:text-white',
  soft: 'border border-stone-200 bg-white text-stone-700 hover:border-gold-500 hover:bg-cream-100',
  ghost: 'bg-transparent text-stone-700 hover:bg-stone-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  link: 'bg-transparent p-0 text-brand-700 underline-offset-4 hover:underline',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-sm',
  icon: 'h-10 w-10',
}

export function buttonClasses({ variant = 'primary', size = 'md', block = false, className = '' } = {}) {
  return [
    'inline-flex select-none items-center justify-center gap-2 rounded-lg font-semibold tracking-wide transition-all duration-200',
    'disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
    VARIANTS[variant],
    variant === 'link' ? '' : SIZES[size],
    block ? 'w-full' : '',
    className,
  ].join(' ')
}
