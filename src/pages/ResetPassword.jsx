import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../api/auth'
import Button from '../components/common/Button'
import { EmptyState, InlineAlert } from '../components/common/States'
import { PasswordField } from '../components/forms/Fields'
import AuthShell from '../components/layout/AuthShell'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { rules } from '../utils/validators'

export default function ResetPassword() {
  useDocumentTitle('Choose a new password')
  const [params] = useSearchParams()
  const uid = params.get('uid')
  const token = params.get('token')
  const navigate = useNavigate()
  const toast = useToast()
  const form = useForm(
    { new_password: '', confirm_password: '' },
    {
      new_password: [rules.required('New password'), rules.password()],
      confirm_password: [rules.required('Please confirm your password'), rules.matches((v) => v.new_password, 'Passwords do not match.')],
    },
  )

  if (!uid || !token) {
    return (
      <div className="container-page">
        <EmptyState
          title="Invalid reset link"
          description="This password reset link is incomplete or has expired. Please request a new one."
          action={<Button to="/forgot-password">Request a new link</Button>}
        />
      </div>
    )
  }

  const submit = form.handleSubmit(async (values) => {
    const { message } = await resetPassword({ uid, token, ...values })
    toast.success(message || 'Password updated. Please sign in.')
    navigate('/login', { replace: true })
  })

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Your new password will sign you out of every other device."
      footer={
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {form.formError && <InlineAlert>{form.formError}</InlineAlert>}
        <PasswordField label="New password" autoComplete="new-password" required {...form.bind('new_password')} />
        <PasswordField label="Confirm new password" autoComplete="new-password" required {...form.bind('confirm_password')} />
        <Button type="submit" block size="lg" loading={form.submitting}>
          Update password
        </Button>
      </form>
    </AuthShell>
  )
}
