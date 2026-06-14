import axiosInstance from './axiosInstance'

export const createReservation = (reservationData) => {
  return axiosInstance.post('/reservations', reservationData)
}

export const getReservationPaymentPreview = (reservationData) => {
  return axiosInstance.post('/reservations/payment-preview', reservationData)
}

export const retryReservationPayment = (reservationId) => {
  return axiosInstance.post(`/reservations/${reservationId}/payment-retry`)
}

export const getMyReservations = (params) => {
  return axiosInstance.get('/reservations/me', { params })
}

export const cancelReservation = (reservationId) => {
  return axiosInstance.patch(`/reservations/${reservationId}/cancel`)
}
