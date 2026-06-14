import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/useAuth'

const defaultNavItems = [
  { to: '/rooms', label: '스터디룸' },
]

const adminNavItems = [
  { to: '/admin/rooms', label: '방 관리' },
  { to: '/admin/reservations', label: '예약 관리' },
  { to: '/admin/chat', label: '문의 채팅' },
]

function Header() {
  const navigate = useNavigate()
  const { isAuthenticated, isAuthLoading, logout, role } = useAuth()

  const handleLogout = () => {
    const shouldLogout = window.confirm('로그아웃 하시겠습니까?')

    if (!shouldLogout) {
      return
    }

    logout()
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
          {role === 'ADMIN' &&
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
          {!isAuthLoading && isAuthenticated ? (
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
