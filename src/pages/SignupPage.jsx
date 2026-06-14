import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signup } from '../api/authApi'

function SignupPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirm: '',
  })
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (formData.password !== formData.passwordConfirm) {
      setErrorMessage('비밀번호가 일치하지 않습니다.')
      return
    }

    setIsSubmitting(true)

    try {
      await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })
      navigate('/signup/welcome', { state: { name: formData.name } })
    } catch (error) {
      const message =
        error.response?.data?.message ?? '회원가입에 실패했습니다. 입력 정보를 확인해주세요.'

      setErrorMessage(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <div className="auth-panel__header">
          <h1>회원가입</h1>
          <p>Donghyeon Lab에서 사용할 계정을 생성하세요.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field" htmlFor="name">
            <span>이름</span>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </label>

          <label className="form-field" htmlFor="email">
            <span>이메일</span>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>

          <label className="form-field" htmlFor="password">
            <span>비밀번호</span>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </label>

          <label className="form-field" htmlFor="password-confirm">
            <span>비밀번호 확인</span>
            <input
              id="password-confirm"
              name="passwordConfirm"
              type="password"
              value={formData.passwordConfirm}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </label>

          {errorMessage && <p className="form-error">{errorMessage}</p>}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? '가입 중...' : '회원가입'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default SignupPage
