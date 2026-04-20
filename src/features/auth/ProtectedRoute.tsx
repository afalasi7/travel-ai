import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '../../app/providers/AuthProvider'

export function ProtectedRoute() {
  const { loading, session } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="auth-status">Loading your session...</p>
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
