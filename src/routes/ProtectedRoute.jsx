import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getMyInfo } from '../api/authApi'
import { getObjectFromResponse } from '../api/responseUtils'
import { getAccessToken, getUserRole } from '../utils/authStorage'

function ProtectedRoute({ requiredRole }) {
  const location = useLocation()
  const [role, setRole] = useState(getUserRole())
  const [isLoading, setIsLoading] = useState(Boolean(requiredRole && getAccessToken() && !role))
  const isLoggedIn = Boolean(getAccessToken())

  useEffect(() => {
    if (!requiredRole || !isLoggedIn || role) {
      return
    }

    const fetchMyInfo = async () => {
      try {
        const response = await getMyInfo()
        const member = getObjectFromResponse(response.data)
        const fetchedRole = member?.role ?? ''

        if (fetchedRole) {
          localStorage.setItem('userRole', fetchedRole)
        }

        setRole(fetchedRole)
      } catch {
        setRole('')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMyInfo()
  }, [isLoggedIn, requiredRole, role])

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (isLoading) {
    return <p className="state-message">권한을 확인하는 중입니다.</p>
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/rooms" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
