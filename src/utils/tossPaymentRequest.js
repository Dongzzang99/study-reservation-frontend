import { loadTossPayments } from './tossPayments'

const getReservationId = (reservation) => {
  return reservation?.reservationId ?? reservation?.id
}

const getPaymentRedirectUrl = (path, reservationId) => {
  const url = new URL(path, window.location.origin)

  url.searchParams.set('reservationId', reservationId)

  return url.toString()
}

const createPaymentRequestError = (message) => {
  const error = new Error(message)

  error.userMessage = message

  return error
}

export const requestTossReservationPayment = async ({ reservation, payment }) => {
  const reservationId = getReservationId(reservation)
  const tossClientKey = import.meta.env.VITE_TOSS_CLIENT_KEY

  if (!reservationId || !payment?.orderId || !payment?.orderName) {
    throw createPaymentRequestError('결제 정보가 올바르지 않습니다.')
  }

  if (!Number.isFinite(Number(payment.amount))) {
    throw createPaymentRequestError('결제 금액 정보가 올바르지 않습니다.')
  }

  if (!tossClientKey) {
    throw createPaymentRequestError('토스 클라이언트 키가 설정되어 있지 않습니다.')
  }

  const TossPayments = await loadTossPayments()
  const tossPayments = TossPayments(tossClientKey)

  await tossPayments.requestPayment('카드', {
    amount: Number(payment.amount),
    orderId: payment.orderId,
    orderName: payment.orderName,
    successUrl: getPaymentRedirectUrl('/payments/success', reservationId),
    failUrl: getPaymentRedirectUrl('/payments/fail', reservationId),
  })
}
