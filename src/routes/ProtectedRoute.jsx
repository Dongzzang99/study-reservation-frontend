import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'

function ProtectedRoute({ requiredRole }) {
  const location = useLocation()
  const { isAuthenticated, isAuthLoading, role } = useAuth()

  if (isAuthLoading) {
    return <p className="state-message">권한을 확인하는 중입니다.</p>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/rooms" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
