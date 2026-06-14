import axiosInstance from './axiosInstance'

export const createOrGetChatRoom = () => {
  return axiosInstance.post('/chat/rooms')
}

export const getMyChatRoom = () => {
  return axiosInstance.get('/chat/rooms/me')
}

export const getAdminChatRooms = () => {
  return axiosInstance.get('/admin/chat/rooms')
}

export const getChatMessages = (chatRoomId) => {
  return axiosInstance.get(`/chat/rooms/${chatRoomId}/messages`)
}

export const sendChatMessage = (chatRoomId, messageData) => {
  return axiosInstance.post(`/chat/rooms/${chatRoomId}/messages`, messageData)
}

export const closeAdminChatRoom = (chatRoomId) => {
  return axiosInstance.patch(`/admin/chat/rooms/${chatRoomId}/close`)
}
