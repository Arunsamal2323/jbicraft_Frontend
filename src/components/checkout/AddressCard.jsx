import { Briefcase, Home, MapPin, Phone } from 'lucide-react'

const ICONS = { HOME: Home, WORK: Briefcase, OTHER: MapPin }

// eslint-disable-next-line react-refresh/only-export-components
export function formatAddressLines(a) {
  return [
    [a.address_line1, a.address_line2].filter(Boolean).join(', '),
    a.landmark ? `Near ${a.landmark}` : null,
    `${a.city}, ${a.state} – ${a.pincode}`,
    a.country && a.country !== 'India' ? a.country : null,
  ].filter(Boolean)
}

/** Read-only address block (also used for order address snapshots). */
export default function AddressCard({ address, compact = false, badge }) {
  if (!address) return null
  const Icon = ICONS[address.address_type] || MapPin
  return (
    <div className="text-sm">
      <p className="flex flex-wrap items-center gap-2 font-semibold text-ink-800">
        {address.full_name}
        {address.address_type && (
          <span className="inline-flex items-center gap-1 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-600">
            <Icon className="h-3 w-3" /> {address.address_type}
          </span>
        )}
        {badge}
      </p>
      <div className={`mt-1 text-stone-600 ${compact ? 'text-xs' : ''}`}>
        {formatAddressLines(address).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      {address.phone && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-500">
          <Phone className="h-3 w-3" /> +91 {address.phone}
        </p>
      )}
    </div>
  )
}
