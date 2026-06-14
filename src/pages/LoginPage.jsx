import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyInfo, login } from '../api/authApi'
import { getObjectFromResponse } from '../api/responseUtils'
import { setAuthUser } from '../utils/authStorage'

const getAccessToken = (data) => {
  return (
    data?.accessToken ??
    data?.token ??
    data?.data?.accessToken ??
    data?.data?.token ??
    data?.result?.accessToken ??
    data?.result?.token
  )
}

function LoginPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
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
    setIsSubmitting(true)

    try {
      const response = await login(formData)
      const accessToken = getAccessToken(response.data)

      if (!accessToken) {
        console.error('Login response does not include access token:', response.data)
        throw new Error('Access token is missing.')
      }

      setAuthUser({ accessToken })

      const myInfoResponse = await getMyInfo()
      const member = getObjectFromResponse(myInfoResponse.data)

      setAuthUser({ accessToken, role: member?.role })
      navigate('/rooms')
    } catch (error) {
      console.error('Login failed:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      })
      setErrorMessage('이메일 또는 비밀번호를 확인해주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <div className="auth-panel__header">
          <h1>로그인</h1>
          <p>Donghyeon Lab 스터디룸 예약을 시작하세요.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              required
            />
          </label>

          {errorMessage && <p className="form-error">{errorMessage}</p>}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? '로그인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default LoginPage
