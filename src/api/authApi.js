import axiosInstance from './axiosInstance'

export const login = (loginData) => {
  return axiosInstance.post('/auth/login', loginData)
}

export const signup = (signupData) => {
  return axiosInstance.post('/members/signup', signupData)
}

export const getMyInfo = () => {
  return axiosInstance.get('/members/me')
}
