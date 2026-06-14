import { useEffect, useState } from 'react'
import { getAdminReservations } from '../../api/adminApi'
import { getItemsFromResponse } from '../../api/responseUtils'

const getUserName = (reservation) => {
  return (
    reservation.userName ??
    reservation.memberName ??
    reservation.user?.name ??
    reservation.member?.name ??
    '예약자 정보 없음'
  )
}

const getUserId = (reservation) => {
  return (
    reservation.member?.id ??
    reservation.memberId ??
    reservation.member_id ??
    reservation.memberID ??
    reservation.memberNo ??
    reservation.member?.memberId ??
    reservation.member?.member_id ??
    reservation.member?.memberID ??
    reservation.member?.memberNo ??
    reservation.user?.id ??
    reservation.userId ??
    reservation.user_id ??
    reservation.user?.userId ??
    reservation.user?.user_id ??
    reservation.user?.memberId ??
    reservation.user?.member_id ??
    'ID 정보 없음'
  )
}

const getRoomName = (reservation) => {
  return (
    reservation.roomName ??
    reservation.room?.name ??
    reservation.room?.roomName ??
    '스터디룸 정보 없음'
  )
}

function AdminReservationPage() {
  const [reservations, setReservations] = useState([])
  const [filters, setFilters] = useState({
    date: '',
    roomId: '',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const fetchAdminReservations = async (params = {}) => {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const response = await getAdminReservations(params)
      setReservations(getItemsFromResponse(response.data, ['reservations']))
    } catch {
      setErrorMessage('전체 예약 목록을 불러오지 못했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const loadAdminReservations = async () => {
      try {
        const response = await getAdminReservations()
        setReservations(getItemsFromResponse(response.data, ['reservations']))
      } catch {
        setErrorMessage('전체 예약 목록을 불러오지 못했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    loadAdminReservations()
  }, [])

  const handleFilterChange = (event) => {
    const { name, value } = event.target

    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }))
  }

  const handleFilterSubmit = (event) => {
    event.preventDefault()

    fetchAdminReservations({
      ...(filters.date ? { date: filters.date } : {}),
      ...(filters.roomId ? { roomId: Number(filters.roomId) } : {}),
    })
  }

  return (
    <section className="admin-page">
      <div className="page-header">
        <h1>예약 관리</h1>
        <p>전체 스터디룸 예약 현황을 확인하세요.</p>
      </div>

      <form className="admin-filter-form" onSubmit={handleFilterSubmit}>
        <label className="form-field" htmlFor="reservation-filter-date">
          <span>날짜</span>
          <input
            id="reservation-filter-date"
            name="date"
            type="date"
            value={filters.date}
            onChange={handleFilterChange}
          />
        </label>

        <label className="form-field" htmlFor="reservation-filter-room">
          <span>방 ID</span>
          <input
            id="reservation-filter-room"
            name="roomId"
            type="number"
            min="1"
            value={filters.roomId}
            onChange={handleFilterChange}
          />
        </label>

        <div className="admin-filter-form__actions">
          <button className="primary-button" type="submit" disabled={isLoading}>
            조회
          </button>
        </div>
      </form>

      {isLoading && <p className="state-message">예약 목록을 불러오는 중입니다.</p>}

      {!isLoading && errorMessage && (
        <p className="state-message state-message--error">{errorMessage}</p>
      )}

      {!isLoading && !errorMessage && reservations.length === 0 && (
        <p className="state-message">등록된 예약 내역이 없습니다.</p>
      )}

      {!isLoading && !errorMessage && reservations.length > 0 && (
        <div className="admin-table-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th>예약자 ID</th>
                <th>예약자 이름</th>
                <th>방 이름</th>
                <th>날짜</th>
                <th>시작 시간</th>
                <th>종료 시간</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((reservation, index) => {
                const reservationId = reservation.id ?? reservation.reservationId
                const status = reservation.status ?? '상태 정보 없음'

                return (
                  <tr key={reservationId ?? `admin-reservation-${index}`}>
                    <td>{getUserId(reservation)}</td>
                    <td>{getUserName(reservation)}</td>
                    <td>{getRoomName(reservation)}</td>
                    <td>
                      {reservation.reservationDate ??
                        reservation.date ??
                        '날짜 정보 없음'}
                    </td>
                    <td>{reservation.startTime ?? '시작 시간 정보 없음'}</td>
                    <td>{reservation.endTime ?? '종료 시간 정보 없음'}</td>
                    <td>
                      <span className="status-badge">{status}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default AdminReservationPage
