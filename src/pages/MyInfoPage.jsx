import { useEffect, useState } from 'react'
import { getMyInfo } from '../api/authApi'
import { getObjectFromResponse } from '../api/responseUtils'

const getRoleLabel = (role) => {
  if (role === 'ADMIN') {
    return '관리자'
  }

  if (role === 'USER') {
    return '일반 회원'
  }

  return '권한 정보 없음'
}

function MyInfoPage() {
  const [member, setMember] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const fetchMyInfo = async () => {
      try {
        const response = await getMyInfo()
        setMember(getObjectFromResponse(response.data))
      } catch {
        setErrorMessage('내 정보를 불러오지 못했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMyInfo()
  }, [])

  return (
    <section className="my-info-page">
      <div className="page-header">
        <h1>내 정보</h1>
        <p>현재 로그인한 계정 정보를 확인하세요.</p>
      </div>

      {isLoading && <p className="state-message">내 정보를 불러오는 중입니다.</p>}

      {!isLoading && errorMessage && (
        <p className="state-message state-message--error">{errorMessage}</p>
      )}

      {!isLoading && !errorMessage && member && (
        <div className="my-info-panel">
          <dl className="my-info-list">
            <div>
              <dt>회원 ID</dt>
              <dd>{member.memberId ?? member.id ?? 'ID 정보 없음'}</dd>
            </div>
            <div>
              <dt>이름</dt>
              <dd>{member.name ?? '이름 정보 없음'}</dd>
            </div>
            <div>
              <dt>이메일</dt>
              <dd>{member.email ?? '이메일 정보 없음'}</dd>
            </div>
            <div>
              <dt>권한</dt>
              <dd>
                <span className="status-badge">{getRoleLabel(member.role)}</span>
              </dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  )
}

export default MyInfoPage
