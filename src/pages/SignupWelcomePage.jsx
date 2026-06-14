import { Link, useLocation } from 'react-router-dom'

function SignupWelcomePage() {
  const location = useLocation()
  const name = location.state?.name

  return (
    <section className="welcome-page">
      <div className="welcome-panel">
        <p className="welcome-panel__eyebrow">회원가입 완료</p>
        <h1>{name ? `${name}님, 환영합니다.` : '환영합니다.'}</h1>
        <p>
          Donghyeon Lab 스터디룸 예약 계정이 생성되었습니다. 로그인 후 원하는
          공간과 시간을 선택해 예약을 시작하세요.
        </p>
        <div className="welcome-panel__actions">
          <Link className="primary-button" to="/login">
            로그인하기
          </Link>
          <Link className="secondary-button" to="/rooms">
            스터디룸 둘러보기
          </Link>
        </div>
      </div>
    </section>
  )
}

export default SignupWelcomePage
