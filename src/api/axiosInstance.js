import axios from 'axios'
import { clearAuthUser } from '../utils/authStorage'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api',
})

const publicPaths = ['/auth/login', '/members/signup']

const isPublicRequest = (config) => {
  if (publicPaths.some((path) => config.url === path)) {
    return true
  }

  return config.method?.toLowerCase() === 'get' && config.url?.startsWith('/rooms')
}

axiosInstance.interceptors.request.use(
  (config) => {
    if (isPublicRequest(config)) {
      delete config.headers.Authorization
      return config
    }

    const accessToken = localStorage.getItem('accessToken')

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  (error) => Promise.reject(error),
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthUser()
      window.dispatchEvent(new Event('auth:logout'))

      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }

    console.error('API response error:', error)
    return Promise.reject(error)
  },
)

export default axiosInstance
