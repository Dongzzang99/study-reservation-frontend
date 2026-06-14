import { useEffect, useState } from 'react'
import {
  cancelReservation,
  getMyReservations,
  retryReservationPayment,
} from '../api/reservationApi'
import { getItemsFromResponse, getObjectFromResponse } from '../api/responseUtils'
import { requestTossReservationPayment } from '../utils/tossPaymentRequest'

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

const getReservationCreatedAt = (reservation) => {
  return (
    reservation.createdAt ??
    reservation.reservationCreatedAt ??
    reservation.reservedAt ??
    reservation.createdDate ??
    reservation.paymentPendingAt ??
    reservation.updatedAt ??
    ''
  )
}

const getDateTimeValue = (value) => {
  if (!value) {
    return null
  }

  const dateTime = new Date(value).getTime()

  return Number.isFinite(dateTime) ? dateTime : null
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
  return [...reservations].sort((firstReservation, secondReservation) => {
    const firstCreatedAt = getDateTimeValue(
      getReservationCreatedAt(firstReservation),
    )
    const secondCreatedAt = getDateTimeValue(
      getReservationCreatedAt(secondReservation),
    )

    if (firstCreatedAt && secondCreatedAt) {
      return secondCreatedAt - firstCreatedAt
    }

    if (firstCreatedAt) {
      return -1
    }

    if (secondCreatedAt) {
      return 1
    }

    return compareReservationDateTime(firstReservation, secondReservation)
  })
}

const getReservationErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response?.data

  return (
    responseData?.data?.message ||
    responseData?.message ||
    error.userMessage ||
    fallbackMessage
  )
}

const getPaymentRetryData = (data) => {
  const paymentRetryResponse = getObjectFromResponse(data)

  return {
    reservation: paymentRetryResponse?.reservation,
    payment: paymentRetryResponse?.payment,
  }
}

const getExpiresAtTime = (reservation) => {
  const expiresAt = reservation.expiresAt

  if (!expiresAt) {
    return null
  }

  const expiresAtTime = new Date(expiresAt).getTime()

  return Number.isFinite(expiresAtTime) ? expiresAtTime : null
}

const getPendingPaymentTimeLabel = (reservation, now) => {
  if (!now) {
    return '결제 제한 시간 확인 중'
  }

  const expiresAtTime = getExpiresAtTime(reservation)

  if (!expiresAtTime) {
    return '결제 제한 시간 정보 없음'
  }

  const remainingMilliseconds = expiresAtTime - now

  if (remainingMilliseconds <= 0) {
    return '결제 가능 시간이 만료되었습니다.'
  }

  const remainingSeconds = Math.ceil(remainingMilliseconds / 1000)
  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60

  return `결제 가능 시간 ${minutes}:${String(seconds).padStart(2, '0')}`
}

const isPendingPaymentExpired = (reservation, now) => {
  if (!now) {
    return false
  }

  const expiresAtTime = getExpiresAtTime(reservation)

  return Boolean(expiresAtTime && expiresAtTime <= now)
}

function MyReservationsPage() {
  const [reservations, setReservations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [cancelErrorMessage, setCancelErrorMessage] = useState('')
  const [cancelingReservationId, setCancelingReservationId] = useState(null)
  const [retryingReservationId, setRetryingReservationId] = useState(null)
  const [now, setNow] = useState(0)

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

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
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
      setCancelErrorMessage(
        getReservationErrorMessage(error, '예약 취소에 실패했습니다.'),
      )
    } finally {
      setCancelingReservationId(null)
    }
  }

  const handleRetryPayment = async (reservationId) => {
    setCancelErrorMessage('')
    setRetryingReservationId(reservationId)

    try {
      const response = await retryReservationPayment(reservationId)
      const paymentRetryData = getPaymentRetryData(response.data)

      await requestTossReservationPayment({
        reservation: paymentRetryData.reservation,
        payment: paymentRetryData.payment,
      })
    } catch (error) {
      setCancelErrorMessage(
        getReservationErrorMessage(
          error,
          '결제 재시도 정보를 불러오지 못했습니다.',
        ),
      )
      await refreshMyReservations()
    } finally {
      setRetryingReservationId(null)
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
            const isPaymentPending = status === 'PAYMENT_PENDING'
            const isPaymentExpired = isPendingPaymentExpired(reservation, now)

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
                      {isPaymentPending && (
                        <div>
                          <dt>결제 제한</dt>
                          <dd>{getPendingPaymentTimeLabel(reservation, now)}</dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  {['RESERVED', 'PAYMENT_PENDING'].includes(status) && (
                    <div className="reservation-card__actions">
                      {isPaymentPending && !isPaymentExpired && (
                        <button
                          className="primary-button"
                          type="button"
                          onClick={() => handleRetryPayment(reservationId)}
                          disabled={
                            !reservationId ||
                            retryingReservationId === reservationId
                          }
                        >
                          {retryingReservationId === reservationId
                            ? '결제창 요청 중...'
                            : '다시 결제'}
                        </button>
                      )}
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
                    </div>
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
