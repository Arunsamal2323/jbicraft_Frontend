import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, KeyRound, MailWarning, ShieldCheck } from 'lucide-react'
import { changePassword, resendVerificationEmail, updateMe } from '../api/auth'
import Button from '../components/common/Button'
import { InlineAlert } from '../components/common/States'
import { PasswordField, TextField } from '../components/forms/Fields'
import { AccountHeader } from '../components/layout/AccountLayout'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { formatDate } from '../utils/format'
import { normalizeMobile, rules } from '../utils/validators'

function ProfileForm({ user, onSaved }) {
  const toast = useToast()
  const form = useForm(
    {
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      mobile_number: user.mobile_number || '',
      date_of_birth: user.date_of_birth || '',
    },
    {
      first_name: [rules.required('First name'), rules.maxLength(150, 'First name')],
      last_name: [rules.maxLength(150, 'Last name')],
      mobile_number: [rules.mobile()],
      date_of_birth: [(v) => (!v || new Date(v) < new Date() ? null : 'Date of birth must be in the past.')],
    },
  )

  const submit = form.handleSubmit(async (values) => {
    const { data, message } = await updateMe({
      first_name: values.first_name.trim(),
      last_name: values.last_name.trim(),
      mobile_number: values.mobile_number ? normalizeMobile(values.mobile_number) : null,
      date_of_birth: values.date_of_birth || null,
    })
    onSaved(data)
    toast.success(message || 'Profile updated.')
  })

  return (
    <form onSubmit={submit} noValidate className="card p-5 sm:p-7">
      <h2 className="text-lg font-semibold">Personal details</h2>
      <p className="mt-1 text-sm text-stone-500">Keep your name and contact number up to date for smooth deliveries.</p>
      {form.formError && <InlineAlert className="mt-4">{form.formError}</InlineAlert>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <TextField label="First name" required autoComplete="given-name" {...form.bind('first_name')} />
        <TextField label="Last name" autoComplete="family-name" {...form.bind('last_name')} />
        <TextField label="Email address" value={user.email} disabled hint="Email cannot be changed." readOnly />
        <TextField
          label="Mobile number"
          inputMode="numeric"
          prefix="+91"
          autoComplete="tel-national"
          hint={user.mobile_number ? (user.is_mobile_verified ? 'Verified' : 'Not verified') : undefined}
          {...form.bind('mobile_number')}
        />
        <TextField label="Date of birth" type="date" max={new Date().toISOString().slice(0, 10)} {...form.bind('date_of_birth')} />
      </div>
      <div className="mt-6 flex justify-end">
        <Button type="submit" loading={form.submitting}>
          Save changes
        </Button>
      </div>
    </form>
  )
}

function ChangePasswordForm() {
  const toast = useToast()
  const { endSession } = useAuth()
  const navigate = useNavigate()
  const form = useForm(
    { current_password: '', new_password: '', confirm_password: '' },
    {
      current_password: [rules.required('Current password')],
      new_password: [rules.required('New password'), rules.password(), (v, all) => (v && v === all.current_password ? 'Choose a password different from your current one.' : null)],
      confirm_password: [rules.required('Please confirm your password'), rules.matches((v) => v.new_password, 'Passwords do not match.')],
    },
  )

  const submit = form.handleSubmit(async (values) => {
    await changePassword(values)
    // The backend revokes every refresh token on password change, including this session's.
    toast.success('Password changed. Please sign in with your new password.')
    endSession()
    navigate('/login', { replace: true, state: { from: '/account', notice: 'Your password was changed. Sign in again to continue.' } })
  })

  return (
    <form onSubmit={submit} noValidate className="card p-5 sm:p-7">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <KeyRound className="h-5 w-5 text-brand-600" /> Change password
      </h2>
      <p className="mt-1 text-sm text-stone-500">For your security, you&apos;ll be signed out of all devices after changing it.</p>
      {form.formError && <InlineAlert className="mt-4">{form.formError}</InlineAlert>}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <PasswordField label="Current password" autoComplete="current-password" required {...form.bind('current_password')} />
        <PasswordField label="New password" autoComplete="new-password" required {...form.bind('new_password')} />
        <PasswordField label="Confirm new password" autoComplete="new-password" required {...form.bind('confirm_password')} />
      </div>
      <div className="mt-6 flex justify-end">
        <Button type="submit" variant="dark" loading={form.submitting}>
          Update password
        </Button>
      </div>
    </form>
  )
}

export default function Profile() {
  useDocumentTitle('My profile')
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [sending, setSending] = useState(false)

  const resend = async () => {
    setSending(true)
    try {
      const { message } = await resendVerificationEmail()
      toast.success(message || 'Verification email sent.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSending(false)
    }
  }

  if (!user) return null
  return (
    <div className="space-y-6">
      <AccountHeader title="My profile" description={`Member since ${formatDate(user.created_at)}`} />

      {user.is_email_verified ? (
        <InlineAlert tone="success">
          <span className="flex items-center gap-2">
            <BadgeCheck className="h-4 w-4" /> Your email <strong>{user.email}</strong> is verified.
          </span>
        </InlineAlert>
      ) : (
        <InlineAlert tone="warning">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <MailWarning className="h-4 w-4" /> Please verify <strong>{user.email}</strong> to receive order updates.
            </span>
            <Button size="sm" variant="soft" onClick={resend} loading={sending}>
              Resend verification email
            </Button>
          </div>
        </InlineAlert>
      )}

      <ProfileForm key={user.updated_at} user={user} onSaved={setUser} />
      <ChangePasswordForm />

      <p className="flex items-center gap-2 text-xs text-stone-500">
        <ShieldCheck className="h-4 w-4" /> Your session token is kept in memory; we never store your password on this device.
      </p>
    </div>
  )
}
