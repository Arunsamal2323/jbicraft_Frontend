import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import { InlineAlert } from '../components/common/States'
import { Checkbox, PasswordField, TextField } from '../components/forms/Fields'
import AuthShell from '../components/layout/AuthShell'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { rules } from '../utils/validators'

export default function Login() {
  useDocumentTitle('Sign in')
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const notice = location.state?.notice

  const form = useForm(
    { email: '', password: '', remember: true },
    { email: [rules.required('Email'), rules.email()], password: [rules.required('Password')] },
  )

  const submit = form.handleSubmit(async (values) => {
    const user = await login(values)
    toast.success(`Welcome back${user?.first_name ? `, ${user.first_name}` : ''}!`)
    navigate(from, { replace: true })
  })

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your account"
      footer={
        <>
          New here?{' '}
          <Link to="/register" state={{ from }} className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {notice && <InlineAlert tone="info">{notice}</InlineAlert>}
        {form.formError && <InlineAlert>{form.formError}</InlineAlert>}
        <TextField label="Email address" type="email" autoComplete="email" required {...form.bind('email')} />
        <div>
          <PasswordField label="Password" autoComplete="current-password" required {...form.bind('password')} />
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-700 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>
        <Checkbox
          label="Keep me signed in"
          // description="Uncheck on shared devices — you'll be signed out when the tab closes."
          checked={form.values.remember}
          onChange={(e) => form.setField('remember', e.target.checked)}
        />
        <Button type="submit" block size="lg" loading={form.submitting}>
          Sign in
        </Button>
      </form>
    </AuthShell>
  )
}
