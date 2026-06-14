import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  createReservation,
  getReservationPaymentPreview,
} from '../api/reservationApi'
import { getObjectFromResponse } from '../api/responseUtils'
import { requestTossReservationPayment } from '../utils/tossPaymentRequest'

const purposeOptions = [
  '개인 공부',
  '그룹 스터디',
  '회의',
  '면접/상담',
  '프로젝트 작업',
  '기타',
]

const formatTimeForDisplay = (time) => {
  if (typeof time !== 'string') {
    return ''
  }

  return time.slice(0, 5)
}

const formatPrice = (price) => {
  const priceNumber = Number(price)

  if (!Number.isFinite(priceNumber)) {
    return '금액 확인 필요'
  }

  return `${priceNumber.toLocaleString('ko-KR')}원`
}

const getReservationErrorMessage = (error) => {
  const responseData = error.response?.data

  return (
    responseData?.data?.message ||
    responseData?.message ||
    '예약 요청 중 오류가 발생했습니다.'
  )
}

const getTossPaymentRequest = (responseData) => {
  const reservationResponse = getObjectFromResponse(responseData)

  return {
    reservation: reservationResponse?.reservation,
    payment: reservationResponse?.payment,
  }
}

function PaymentPage() {
  const { roomId } = useParams()
  const location = useLocation()
  const reservation = location.state?.reservation
  const [purpose, setPurpose] = useState('')
  const [requestText, setRequestText] = useState('')
  const [paymentPreview, setPaymentPreview] = useState(null)
  const [isPaymentLoading, setIsPaymentLoading] = useState(Boolean(reservation))
  const [paymentErrorMessage, setPaymentErrorMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!reservation) {
      return
    }

    const fetchPaymentPreview = async () => {
      try {
        const response = await getReservationPaymentPreview({
          roomId: Number(roomId),
          reservationDate: reservation.reservationDate,
          startTime: reservation.startTime,
          endTime: reservation.endTime,
        })

        setPaymentPreview(getObjectFromResponse(response.data))
      } catch (error) {
        setPaymentErrorMessage(getReservationErrorMessage(error))
      } finally {
        setIsPaymentLoading(false)
      }
    }

    fetchPaymentPreview()
  }, [reservation, roomId])

  if (!reservation) {
    return (
      <section className="payment-page">
        <div className="state-message state-message--error">
          예약할 시간 정보가 없습니다. 예약 화면에서 시간을 다시 선택해주세요.
        </div>
        <Link className="secondary-button payment-back-link" to={`/rooms/${roomId}`}>
          예약 화면으로 돌아가기
        </Link>
      </section>
    )
  }

  const durationHours = paymentPreview?.durationHours
  const hourlyPrice = paymentPreview?.hourlyPrice
  const paymentAmount = paymentPreview?.paymentAmount

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (!purpose) {
      setErrorMessage('예약 목적을 선택해주세요.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await createReservation({
        roomId: Number(roomId),
        reservationDate: reservation.reservationDate,
        startTime: reservation.startTime,
        endTime: reservation.endTime,
        purpose,
        requestNote: requestText.trim(),
      })
      const reservationPayment = getTossPaymentRequest(response.data)

      await requestTossReservationPayment({
        reservation: reservationPayment.reservation,
        payment: reservationPayment.payment,
      })
    } catch (error) {
      if (error.response) {
        setErrorMessage(getReservationErrorMessage(error))
      } else {
        setErrorMessage(
          error.userMessage || '결제 요청 중 오류가 발생했습니다.',
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="payment-page">
      <div className="page-header">
        <h1>결제</h1>
        <p>예약 정보를 확인하고 결제 정보를 입력하세요.</p>
      </div>

      <div className="payment-layout">
        <div className="payment-panel">
          <h2>예약 정보</h2>
          <dl className="payment-summary-list">
            <div>
              <dt>스터디룸</dt>
              <dd>{reservation.roomName}</dd>
            </div>
            <div>
              <dt>예약 날짜</dt>
              <dd>{reservation.reservationDate}</dd>
            </div>
            <div>
              <dt>예약 시간</dt>
              <dd>
                {formatTimeForDisplay(reservation.startTime)} ~{' '}
                {formatTimeForDisplay(reservation.endTime)}
              </dd>
            </div>
            <div>
              <dt>이용 시간</dt>
              <dd>
                {isPaymentLoading
                  ? '계산 중'
                  : durationHours !== undefined
                    ? `${durationHours}시간`
                    : '이용 시간 확인 필요'}
              </dd>
            </div>
          </dl>
        </div>

        <form className="payment-panel payment-form" onSubmit={handleSubmit}>
          <h2>결제 정보</h2>

          <div className="payment-total">
            <span>결제 금액</span>
            {isPaymentLoading ? (
              <strong>계산 중</strong>
            ) : paymentAmount !== undefined && hourlyPrice !== undefined ? (
              <>
                <strong>{formatPrice(paymentAmount)}</strong>
                <small>1시간 {formatPrice(hourlyPrice)} 기준</small>
              </>
            ) : (
              <strong>금액 확인 필요</strong>
            )}
          </div>

          {paymentErrorMessage && (
            <>
              <p className="form-error">{paymentErrorMessage}</p>
              <Link
                className="secondary-button payment-back-link"
                to={`/rooms/${roomId}`}
              >
                예약 시간 다시 선택
              </Link>
            </>
          )}

          <label className="form-field" htmlFor="reservation-purpose">
            <span>예약 목적</span>
            <select
              id="reservation-purpose"
              value={purpose}
              onChange={(event) => setPurpose(event.target.value)}
              required
            >
              <option value="">목적을 선택하세요</option>
              {purposeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field" htmlFor="reservation-request">
            <span>요청 사항</span>
            <textarea
              id="reservation-request"
              value={requestText}
              onChange={(event) => setRequestText(event.target.value)}
              placeholder="필요한 장비나 요청 사항을 입력하세요."
              rows="5"
            />
          </label>

          {errorMessage && <p className="form-error">{errorMessage}</p>}

          <button
            className="primary-button"
            type="submit"
            disabled={isSubmitting || isPaymentLoading || !paymentPreview}
          >
            {isSubmitting ? '결제창 요청 중...' : '토스페이먼츠로 결제하기'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default PaymentPage
