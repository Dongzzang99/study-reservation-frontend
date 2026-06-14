import axiosInstance from './axiosInstance'

export const getRooms = (params) => {
  return axiosInstance.get('/rooms', { params })
}

export const getRoomDetail = (roomId) => {
  return axiosInstance.get(`/rooms/${roomId}`)
}

export const getAvailableTimes = (roomId, params) => {
  return axiosInstance.get(`/rooms/${roomId}/available-times`, { params })
}

export const getTimeSlots = (roomId, params) => {
  return axiosInstance.get(`/rooms/${roomId}/time-slots`, { params })
}
