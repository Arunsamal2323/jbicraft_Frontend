import { Briefcase, Home, MapPin } from 'lucide-react'
import { useForm } from '../../hooks/useForm'
import { ADDRESS_TYPES, INDIAN_STATES } from '../../utils/constants'
import { normalizeMobile, rules } from '../../utils/validators'
import Button from '../common/Button'
import { InlineAlert } from '../common/States'
import { Checkbox, SelectField, TextField } from './Fields'

const EMPTY = {
  full_name: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  landmark: '',
  city: '',
  state: '',
  country: 'India',
  pincode: '',
  address_type: 'HOME',
  is_default: false,
}

const SCHEMA = {
  full_name: [rules.required('Full name'), rules.maxLength(150, 'Full name')],
  phone: [rules.required('Mobile number'), rules.mobile()],
  address_line1: [rules.required('Address'), rules.maxLength(255, 'Address')],
  city: [rules.required('City')],
  state: [rules.required('State')],
  pincode: [rules.required('Pincode'), rules.pincode()],
}

const TYPE_ICONS = { HOME: Home, WORK: Briefcase, OTHER: MapPin }

/** Shared add/edit address form (Addresses page + checkout). */
export default function AddressForm({ initial, onSubmit, onCancel, submitLabel = 'Save address' }) {
  const form = useForm({ ...EMPTY, ...(initial || {}) }, SCHEMA)
  const { bind, values, setField, handleSubmit, submitting, formError } = form

  const submit = handleSubmit(async (data) => {
    const payload = {
      full_name: data.full_name.trim(),
      phone: normalizeMobile(data.phone),
      address_line1: data.address_line1.trim(),
      address_line2: data.address_line2.trim(),
      landmark: data.landmark.trim(),
      city: data.city.trim(),
      state: data.state,
      country: data.country || 'India',
      pincode: data.pincode.trim(),
      address_type: data.address_type,
      is_default: Boolean(data.is_default),
    }
    await onSubmit(payload)
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formError && <InlineAlert>{formError}</InlineAlert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" required autoComplete="name" {...bind('full_name')} />
        <TextField label="Mobile number" required inputMode="numeric" autoComplete="tel-national" prefix="+91" maxLength={14} {...bind('phone')} />
      </div>
      <TextField label="Flat, house no., building, street" required autoComplete="address-line1" {...bind('address_line1')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Area, locality (optional)" autoComplete="address-line2" {...bind('address_line2')} />
        <TextField label="Landmark (optional)" {...bind('landmark')} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Pincode" required inputMode="numeric" maxLength={6} autoComplete="postal-code" {...bind('pincode')} />
        <TextField label="City" required autoComplete="address-level2" {...bind('city')} />
        <SelectField label="State" required placeholder="Select state" options={INDIAN_STATES} {...bind('state')} />
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold tracking-wide text-stone-700">Address type</legend>
        <div className="flex flex-wrap gap-2">
          {ADDRESS_TYPES.map((type) => {
            const Icon = TYPE_ICONS[type.value]
            const active = values.address_type === type.value
            return (
              <button
                key={type.value}
                type="button"
                aria-pressed={active}
                onClick={() => setField('address_type', type.value)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active ? 'border-indigo-deep bg-indigo-deep text-white' : 'border-stone-300 bg-white text-stone-700 hover:border-stone-500'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {type.label}
              </button>
            )
          })}
        </div>
      </fieldset>

      <Checkbox
        label="Make this my default address"
        checked={Boolean(values.is_default)}
        onChange={(e) => setField('is_default', e.target.checked)}
      />

      <div className="flex flex-wrap justify-end gap-3 pt-2">
        {onCancel && (
          <Button variant="soft" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
