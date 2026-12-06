import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { forgotPassword } from '../api/auth'
import Button from '../components/common/Button'
import { InlineAlert } from '../components/common/States'
import { TextField } from '../components/forms/Fields'
import AuthShell from '../components/layout/AuthShell'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useForm } from '../hooks/useForm'
import { rules } from '../utils/validators'

export default function ForgotPassword() {
  useDocumentTitle('Forgot password')
  const [sent, setSent] = useState(null)
  const form = useForm({ email: '' }, { email: [rules.required('Email'), rules.email()] })

  const submit = form.handleSubmit(async ({ email }) => {
    const { message } = await forgotPassword(email.trim().toLowerCase())
    setSent(message || 'If an account exists for this email, a reset link has been sent.')
  })

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter the email you registered with and we'll send you a secure reset link."
      footer={
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="text-center">
          <MailCheck className="mx-auto h-12 w-12 text-emerald-600" />
          <p className="mt-4 text-sm text-stone-600">{sent}</p>
          <p className="mt-2 text-xs text-stone-500">The link expires in a couple of hours. Check your spam folder if you don&apos;t see it.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          {form.formError && <InlineAlert>{form.formError}</InlineAlert>}
          <TextField label="Email address" type="email" autoComplete="email" required {...form.bind('email')} />
          <Button type="submit" block size="lg" loading={form.submitting}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
