import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, XCircle } from 'lucide-react'
import { verifyEmail } from '../api/auth'
import Button from '../components/common/Button'
import { PageLoader } from '../components/common/Spinner'
import { EmptyState } from '../components/common/States'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function VerifyEmail() {
  useDocumentTitle('Verify email')
  const [params] = useSearchParams()
  const { isAuthenticated, refreshUser } = useAuth()
  const uid = params.get('uid')
  const token = params.get('token')
  const [state, setState] = useState(() => (uid && token ? { status: 'loading' } : { status: 'error', message: 'This verification link is incomplete.' }))
  const started = useRef(false)

  useEffect(() => {
    if (!uid || !token || started.current) return
    started.current = true
    verifyEmail(uid, token)
      .then(({ message }) => {
        setState({ status: 'success', message: message || 'Email verified successfully.' })
        if (isAuthenticated) refreshUser().catch(() => {})
      })
      .catch((error) => setState({ status: 'error', message: error.message }))
  }, [uid, token, isAuthenticated, refreshUser])

  if (state.status === 'loading') return <PageLoader label="Verifying your email…" />
  return (
    <div className="container-page">
      <EmptyState
        icon={state.status === 'success' ? CheckCircle2 : XCircle}
        title={state.status === 'success' ? 'Email verified' : 'Verification failed'}
        description={state.message}
        action={<Button to={isAuthenticated ? '/account' : '/login'}>{isAuthenticated ? 'Go to my account' : 'Sign in'}</Button>}
      />
    </div>
  )
}
