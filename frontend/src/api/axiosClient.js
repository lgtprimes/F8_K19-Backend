import axios from 'axios'
import { getRequestErrorMessage } from './response.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error) || isRequestCanceled(error)) {
      return Promise.reject(error)
    }

    const requestUrl = error.config?.url?.split('?')[0].replace(/\/+$/, '') || ''
    const isAuthSubmission = ['/auth/login', '/auth/register', '/auth/register/company'].some((path) => (
      requestUrl === path || requestUrl.endsWith(path)
    ))

    if (error.response?.status === 401 && !isAuthSubmission) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
    }

    const message = getRequestErrorMessage(error)
    const normalizedError = new Error(message)

    normalizedError.response = error.response
    normalizedError.status = error.response?.status
    normalizedError.code = error.code

    return Promise.reject(normalizedError)
  },
)

export default axiosClient
