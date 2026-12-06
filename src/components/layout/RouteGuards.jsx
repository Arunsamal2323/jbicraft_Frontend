import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../common/Spinner'

/** Redirects anonymous visitors to /login, remembering the requested page. */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <PageLoader label="Restoring your session…" />
  if (!isAuthenticated) {
    const notice = location.pathname.startsWith('/checkout')
      ? 'Sign in or create an account to continue to checkout. Your bag will be saved to your account.'
      : undefined
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}`, notice }} />
  }
  return <Outlet />
}

/** Login/register pages: signed-in users are sent back where they came from. */
export function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <PageLoader label="Restoring your session…" />
  if (isAuthenticated) return <Navigate to={location.state?.from || '/'} replace />
  return <Outlet />
}
