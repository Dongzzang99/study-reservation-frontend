import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: 'http://localhost:8080/api',
})

const publicPaths = ['/auth/login', '/members/signup']

axiosInstance.interceptors.request.use(
  (config) => {
    const isPublicPath = publicPaths.some((path) => config.url === path)

    if (isPublicPath) {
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
    console.error('API response error:', error)
    return Promise.reject(error)
  },
)

export default axiosInstance
