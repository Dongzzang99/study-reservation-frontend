import axiosInstance from './axiosInstance'

export const createRoom = (roomData) => {
  return axiosInstance.post('/admin/rooms', roomData)
}

export const updateRoom = (roomId, roomData) => {
  return axiosInstance.patch(`/admin/rooms/${roomId}`, roomData)
}

export const deleteRoom = (roomId) => {
  return axiosInstance.delete(`/admin/rooms/${roomId}`)
}

export const getAdminReservations = (params) => {
  return axiosInstance.get('/admin/reservations', { params })
}
