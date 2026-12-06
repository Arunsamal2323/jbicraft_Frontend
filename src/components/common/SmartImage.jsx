import { useState } from 'react'
import { mediaUrl } from '../../utils/media'

/**
 * Image with lazy loading, fade-in and a crafted placeholder when the URL is
 * missing or fails to load (no broken-image icons).
 */
export default function SmartImage({ src, alt = '', className = '', imgClassName = 'object-cover', label, eager = false, sizes }) {
  const url = mediaUrl(src)
  const [state, setState] = useState({ url, loaded: false, failed: false })
  // Reset when the source changes (render-time state adjustment, no effect needed).
  if (state.url !== url) setState({ url, loaded: false, failed: false })

  const showPlaceholder = !url || state.failed
  return (
    <div className={`relative overflow-hidden bg-cream-200 ${className}`}>
      {showPlaceholder ? (
        <Placeholder label={label || alt} />
      ) : (
        <img
          src={url}
          alt={alt}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState((s) => ({ ...s, loaded: true }))}
          onError={() => setState((s) => ({ ...s, failed: true }))}
          className={`h-full w-full transition-opacity duration-500 ${state.loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
      {!showPlaceholder && !state.loaded && <div className="skeleton absolute inset-0 rounded-none" aria-hidden="true" />}
    </div>
  )
}

function Placeholder({ label }) {
  const letter = (label || '').trim().charAt(0).toUpperCase()
  return (
    <div className="hero-pattern flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-cream-200 to-cream-400 text-gold-700">
      <svg viewBox="0 0 48 48" className="h-10 w-10 opacity-70" aria-hidden="true">
        <path d="M24 4 44 24 24 44 4 24Z" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M24 14 34 24 24 34 14 24Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.5" />
        {letter && (
          <text x="24" y="28.5" textAnchor="middle" fontSize="11" fontFamily="Playfair Display, serif" fill="currentColor">
            {letter}
          </text>
        )}
      </svg>
      <span className="sr-only">{label ? `${label} — image unavailable` : 'Image unavailable'}</span>
    </div>
  )
}
