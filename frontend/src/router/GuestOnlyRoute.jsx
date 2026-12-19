import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context.js'
import { getSafeRedirectPath } from '../utils/safeRedirect.js'

function GuestOnlyRoute({ children }) {
  const { isAuthenticated, isAuthLoading } = useAuth()
  const location = useLocation()

  if (isAuthLoading) return null
  return isAuthenticated
    ? <Navigate to={getSafeRedirectPath(location.state?.from)} replace />
    : children
}

export default GuestOnlyRoute
