import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import { InlineAlert } from '../components/common/States'
import { PasswordField, TextField } from '../components/forms/Fields'
import AuthShell from '../components/layout/AuthShell'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { normalizeMobile, rules } from '../utils/validators'

export default function Register() {
  useDocumentTitle('Create account')
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const form = useForm(
    { first_name: '', last_name: '', email: '', mobile_number: '', password: '', confirm_password: '' },
    {
      first_name: [rules.required('First name'), rules.maxLength(150, 'First name')],
      last_name: [rules.maxLength(150, 'Last name')],
      email: [rules.required('Email'), rules.email()],
      mobile_number: [rules.mobile()],
      password: [rules.required('Password'), rules.password()],
      confirm_password: [rules.required('Please confirm your password'), rules.matches((v) => v.password, 'Passwords do not match.')],
    },
  )

  const submit = form.handleSubmit(async (values) => {
    const payload = {
      first_name: values.first_name.trim(),
      last_name: values.last_name.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      confirm_password: values.confirm_password,
    }
    if (values.mobile_number.trim()) payload.mobile_number = normalizeMobile(values.mobile_number)
    const message = await register(payload, false)
    toast.success(message || 'Your account is ready.', { title: 'Welcome!' })
    navigate(from, { replace: true })
  })

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save favourites, check out faster and follow every order."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={{ from }} className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {form.formError && <InlineAlert>{form.formError}</InlineAlert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="First name" autoComplete="given-name" required {...form.bind('first_name')} />
          <TextField label="Last name" autoComplete="family-name" {...form.bind('last_name')} />
        </div>
        <TextField label="Email address" type="email" autoComplete="email" required {...form.bind('email')} />
        <TextField label="Mobile number (optional)" inputMode="numeric" autoComplete="tel-national" prefix="+91" hint="Used for delivery updates." {...form.bind('mobile_number')} />
        <PasswordField label="Password" autoComplete="new-password" required hint="At least 8 characters; avoid common or all-numeric passwords." {...form.bind('password')} />
        <PasswordField label="Confirm password" autoComplete="new-password" required {...form.bind('confirm_password')} />
        <Button type="submit" block size="lg" loading={form.submitting}>
          Create account
        </Button>
        <p className="text-center text-xs text-stone-500">We&apos;ll send a link to verify your email address.</p>
      </form>
    </AuthShell>
  )
}
