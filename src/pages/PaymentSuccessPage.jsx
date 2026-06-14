import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { confirmTossPayment } from '../api/paymentApi'

const PAYMENT_ALREADY_APPROVED_CODE = 'PAYMENT_004'

const getPaymentErrorMessage = (error) => {
  const responseData = error.response?.data

  return (
    responseData?.data?.message ||
    responseData?.message ||
    '결제 승인 처리 중 오류가 발생했습니다.'
  )
}

const getPaymentErrorCode = (error) => {
  return error.response?.data?.data?.code ?? error.response?.data?.code
}

const getPaymentConfirmationStorageKey = (orderId) => {
  return orderId ? `payment-confirmed:${orderId}` : ''
}

const isPaymentConfirmedInSession = (storageKey) => {
  return Boolean(storageKey && sessionStorage.getItem(storageKey) === 'true')
}

function PaymentSuccessPage() {
  const [searchParams] = useSearchParams()
  const reservationId = Number(searchParams.get('reservationId'))
  const paymentKey = searchParams.get('paymentKey')
  const orderId = searchParams.get('orderId')
  const amountParam = searchParams.get('amount')
  const amount = Number(amountParam)
  const hasRequiredPaymentParams =
    Boolean(reservationId) &&
    Boolean(paymentKey) &&
    Boolean(orderId) &&
    Boolean(amountParam) &&
    Number.isFinite(amount)
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const calledRef = useRef(false)
  const mountedRef = useRef(false)
  const storageKey = getPaymentConfirmationStorageKey(orderId)
  const isStoredPaymentConfirmed =
    hasRequiredPaymentParams && isPaymentConfirmedInSession(storageKey)
  const displayStatus = isStoredPaymentConfirmed ? 'success' : status

  useEffect(() => {
    mountedRef.current = true

    if (!hasRequiredPaymentParams) {
      return () => {
        mountedRef.current = false
      }
    }

    if (isPaymentConfirmedInSession(storageKey)) {
      return () => {
        mountedRef.current = false
      }
    }

    if (calledRef.current) {
      return () => {
        mountedRef.current = false
      }
    }

    calledRef.current = true

    const confirmPayment = async () => {
      try {
        setStatus('loading')

        await confirmTossPayment({
          reservationId,
          paymentKey,
          orderId,
          amount,
        })

        sessionStorage.setItem(storageKey, 'true')

        if (mountedRef.current) {
          setStatus('success')
        }
      } catch (error) {
        const code = getPaymentErrorCode(error)

        if (code === PAYMENT_ALREADY_APPROVED_CODE) {
          sessionStorage.setItem(storageKey, 'true')

          if (mountedRef.current) {
            setStatus('success')
          }

          return
        }

        if (mountedRef.current) {
          setStatus('error')
          setErrorMessage(getPaymentErrorMessage(error))
        }
      }
    }

    confirmPayment()

    return () => {
      mountedRef.current = false
    }
  }, [amount, hasRequiredPaymentParams, orderId, paymentKey, reservationId, storageKey])

  if (!hasRequiredPaymentParams) {
    return (
      <section className="payment-result-page">
        <div className="payment-result-panel payment-result-panel--error">
          <h1>결제 승인 실패</h1>
          <p>결제 승인에 필요한 정보가 없습니다.</p>
          <Link className="secondary-button" to="/my-reservations">
            내 예약으로 이동
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="payment-result-page">
      <div className="payment-result-panel">
        {displayStatus === 'loading' && (
          <>
            <h1>결제 승인 중</h1>
            <p>토스페이먼츠 결제 결과를 확인하고 예약을 확정하고 있습니다.</p>
          </>
        )}

        {displayStatus === 'success' && (
          <>
            <h1>예약이 확정되었습니다</h1>
            <p>결제가 완료되어 예약 상태가 RESERVED로 변경되었습니다.</p>
            <Link className="primary-button" to="/my-reservations">
              내 예약 확인
            </Link>
          </>
        )}

        {displayStatus === 'error' && (
          <>
            <h1>결제 승인 실패</h1>
            <p>{errorMessage}</p>
            <Link className="secondary-button" to="/my-reservations">
              내 예약으로 이동
            </Link>
          </>
        )}
      </div>
    </section>
  )
}

export default PaymentSuccessPage
