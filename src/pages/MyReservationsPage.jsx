import { useEffect, useState } from 'react'
import { cancelReservation, getMyReservations } from '../api/reservationApi'
import { getItemsFromResponse } from '../api/responseUtils'

const getRoomName = (reservation) => {
  return (
    reservation.roomName ??
    reservation.room?.name ??
    reservation.room?.roomName ??
    '스터디룸 정보 없음'
  )
}

const normalizeTime = (time) => {
  if (typeof time !== 'string') {
    return ''
  }

  return time.length === 5 ? `${time}:00` : time
}

const getReservationDate = (reservation) => {
  return reservation.reservationDate ?? reservation.date ?? ''
}

const compareReservationDateTime = (firstReservation, secondReservation) => {
  const firstDate = getReservationDate(firstReservation)
  const secondDate = getReservationDate(secondReservation)

  if (!firstDate && !secondDate) {
    return 0
  }

  if (!firstDate) {
    return 1
  }

  if (!secondDate) {
    return -1
  }

  const dateCompareResult = secondDate.localeCompare(firstDate)

  if (dateCompareResult !== 0) {
    return dateCompareResult
  }

  const startTimeCompareResult = normalizeTime(secondReservation.startTime).localeCompare(
    normalizeTime(firstReservation.startTime),
  )

  if (startTimeCompareResult !== 0) {
    return startTimeCompareResult
  }

  return normalizeTime(secondReservation.endTime).localeCompare(
    normalizeTime(firstReservation.endTime),
  )
}

const sortReservationsByDateTime = (reservations) => {
  return [...reservations].sort(compareReservationDateTime)
}

function MyReservationsPage() {
  const [reservations, setReservations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [cancelErrorMessage, setCancelErrorMessage] = useState('')
  const [cancelingReservationId, setCancelingReservationId] = useState(null)

  const refreshMyReservations = async () => {
    setErrorMessage('')

    try {
      const response = await getMyReservations()
      setReservations(
        sortReservationsByDateTime(
          getItemsFromResponse(response.data, ['reservations']),
        ),
      )
    } catch {
      setErrorMessage('예약 내역을 불러오지 못했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const fetchMyReservations = async () => {
      try {
        const response = await getMyReservations()
        setReservations(
          sortReservationsByDateTime(
            getItemsFromResponse(response.data, ['reservations']),
          ),
        )
      } catch {
        setErrorMessage('예약 내역을 불러오지 못했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMyReservations()
  }, [])

  const handleCancelReservation = async (reservationId) => {
    const shouldCancel = window.confirm('정말 예약을 취소하시겠습니까?')

    if (!shouldCancel) {
      return
    }

    setCancelErrorMessage('')
    setCancelingReservationId(reservationId)

    try {
      await cancelReservation(reservationId)
      await refreshMyReservations()
    } catch (error) {
      const message =
        error.response?.data?.message ?? '예약 취소에 실패했습니다.'

      setCancelErrorMessage(message)
    } finally {
      setCancelingReservationId(null)
    }
  }

  return (
    <section className="my-reservations-page">
      <div className="page-header">
        <h1>내 예약</h1>
        <p>예약한 스터디룸과 이용 시간을 확인하세요.</p>
      </div>

      {isLoading && <p className="state-message">예약 내역을 불러오는 중입니다.</p>}

      {!isLoading && errorMessage && (
        <p className="state-message state-message--error">{errorMessage}</p>
      )}

      {!isLoading && !errorMessage && cancelErrorMessage && (
        <p className="state-message state-message--compact state-message--error reservation-list-error">
          {cancelErrorMessage}
        </p>
      )}

      {!isLoading && !errorMessage && reservations.length === 0 && (
        <p className="state-message">아직 예약 내역이 없습니다.</p>
      )}

      {!isLoading && !errorMessage && reservations.length > 0 && (
        <div className="reservation-list">
          {reservations.map((reservation, index) => {
            const reservationId = reservation.id ?? reservation.reservationId
            const status = reservation.status ?? '상태 정보 없음'

            return (
              <article
                className="reservation-card"
                key={reservationId ?? `reservation-${index}`}
              >
                <div className="reservation-card__content">
                  <div>
                    <h2>{getRoomName(reservation)}</h2>
                    <dl className="reservation-card__details">
                      <div>
                        <dt>예약 날짜</dt>
                        <dd>
                          {reservation.reservationDate ??
                            reservation.date ??
                            '날짜 정보 없음'}
                        </dd>
                      </div>
                      <div>
                        <dt>시작 시간</dt>
                        <dd>{reservation.startTime ?? '시작 시간 정보 없음'}</dd>
                      </div>
                      <div>
                        <dt>종료 시간</dt>
                        <dd>{reservation.endTime ?? '종료 시간 정보 없음'}</dd>
                      </div>
                      <div>
                        <dt>상태</dt>
                        <dd>
                          <span className="status-badge">{status}</span>
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {status === 'RESERVED' && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => handleCancelReservation(reservationId)}
                      disabled={
                        !reservationId ||
                        cancelingReservationId === reservationId
                      }
                    >
                      {cancelingReservationId === reservationId
                        ? '취소 중...'
                        : '예약 취소'}
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default MyReservationsPage
