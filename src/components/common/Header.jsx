import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { getMyInfo } from '../../api/authApi'
import { getObjectFromResponse } from '../../api/responseUtils'
import { clearAuthUser, getAccessToken, getUserRole, isAdminUser } from '../../utils/authStorage'

const defaultNavItems = [
  { to: '/rooms', label: '스터디룸' },
]

const adminNavItems = [
  { to: '/admin/rooms', label: '방 관리' },
  { to: '/admin/reservations', label: '예약 관리' },
]

function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const [role, setRole] = useState(getUserRole())
  const isLoggedIn = Boolean(getAccessToken())
  const storedRole = getUserRole()
  const effectiveRole = role || storedRole

  useEffect(() => {
    if (!isLoggedIn) {
      return
    }

    if (getUserRole() || role) {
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
      }
    }

    fetchMyInfo()
  }, [isLoggedIn, location.pathname, role])

  const handleLogout = () => {
    clearAuthUser()
    setRole('')
    navigate('/login')
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <NavLink to="/rooms" className="site-header__brand">
          Donghyeon Lab
        </NavLink>
        <nav className="site-header__nav" aria-label="주요 메뉴">
          {defaultNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? 'site-header__link site-header__link--active'
                  : 'site-header__link'
              }
            >
              {item.label}
            </NavLink>
          ))}
          {(effectiveRole === 'ADMIN' || isAdminUser()) &&
            adminNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'site-header__link site-header__link--active'
                    : 'site-header__link'
                }
              >
                {item.label}
              </NavLink>
            ))}
          {isLoggedIn ? (
            <>
              <NavLink
                to="/me"
                className={({ isActive }) =>
                  isActive
                    ? 'site-header__link site-header__link--active'
                    : 'site-header__link'
                }
              >
                내 정보
              </NavLink>
              <NavLink
                to="/my-reservations"
                className={({ isActive }) =>
                  isActive
                    ? 'site-header__link site-header__link--active'
                    : 'site-header__link'
                }
              >
                내 예약
              </NavLink>
              <button
                className="site-header__link site-header__button"
                type="button"
                onClick={handleLogout}
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive
                    ? 'site-header__link site-header__link--active'
                    : 'site-header__link'
                }
              >
                로그인
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  isActive
                    ? 'site-header__link site-header__link--active'
                    : 'site-header__link'
                }
              >
                회원가입
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
