import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMyInfo } from '../api/authApi'
import { getObjectFromResponse } from '../api/responseUtils'
import { AuthContext } from './AuthContext'
import { clearAuthUser, getAccessToken, setAuthUser } from '../utils/authStorage'

export function AuthProvider({ children }) {
  const [member, setMember] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(getAccessToken()))

  const clearAuthState = useCallback(() => {
    clearAuthUser()
    setMember(null)
    setIsAuthenticated(false)
  }, [])

  const validateAuth = useCallback(async () => {
    const accessToken = getAccessToken()

    if (!accessToken) {
      clearAuthState()
      setIsAuthLoading(false)
      return null
    }

    setIsAuthLoading(true)

    try {
      const response = await getMyInfo()
      const fetchedMember = getObjectFromResponse(response.data)

      if (!fetchedMember) {
        throw new Error('Member information is missing.')
      }

      setAuthUser({ accessToken, role: fetchedMember.role })
      setMember(fetchedMember)
      setIsAuthenticated(true)

      return fetchedMember
    } catch {
      clearAuthState()
      return null
    } finally {
      setIsAuthLoading(false)
    }
  }, [clearAuthState])

  const loginWithToken = useCallback(
    async (accessToken) => {
      setAuthUser({ accessToken })
      return validateAuth()
    },
    [validateAuth],
  )

  const logout = useCallback(() => {
    clearAuthState()
  }, [clearAuthState])

  useEffect(() => {
    const accessToken = getAccessToken()

    if (!accessToken) {
      return
    }

    const validateStoredToken = async () => {
      try {
        const response = await getMyInfo()
        const fetchedMember = getObjectFromResponse(response.data)

        if (!fetchedMember) {
          throw new Error('Member information is missing.')
        }

        setAuthUser({ accessToken, role: fetchedMember.role })
        setMember(fetchedMember)
        setIsAuthenticated(true)
      } catch {
        clearAuthState()
      } finally {
        setIsAuthLoading(false)
      }
    }

    validateStoredToken()
  }, [clearAuthState])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuthState()
    }

    window.addEventListener('auth:logout', handleUnauthorized)

    return () => {
      window.removeEventListener('auth:logout', handleUnauthorized)
    }
  }, [clearAuthState])

  const value = useMemo(
    () => ({
      member,
      role: member?.role ?? '',
      isAuthenticated,
      isAuthLoading,
      loginWithToken,
      logout,
      validateAuth,
    }),
    [
      member,
      isAuthenticated,
      isAuthLoading,
      loginWithToken,
      logout,
      validateAuth,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
