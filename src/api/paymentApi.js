import axiosInstance from './axiosInstance'

export const confirmTossPayment = (paymentData) => {
  return axiosInstance.post('/payments/toss/confirm', paymentData)
}
