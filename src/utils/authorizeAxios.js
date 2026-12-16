import axios from 'axios'
import { toast } from 'react-toastify'
import { interceptorLoadingElements } from '~/utils/fomatter'
import { refreshTokenAPI } from '~/apis'

const authorizeAxiosInstance = axios.create()

authorizeAxiosInstance.defaults.timeout = 10000 * 60 *10
authorizeAxiosInstance.defaults.withCredentials = true

let refreshRequest = null
let onAuthExpired = () => {}

export const setAuthExpiredHandler = (handler) => {
  onAuthExpired = handler
}

const refreshAccessToken = () => {
  if (!refreshRequest) {
    refreshRequest = refreshTokenAPI().finally(() => {
      refreshRequest = null
    })
  }

  return refreshRequest
}

// Add a request interceptor
authorizeAxiosInstance.interceptors.request.use(
   (config) => {
    interceptorLoadingElements(true)
    return config
  },
  (error) => {
    // Do something with request error
    return Promise.reject(error);
  }
);

// Add a response interceptor
authorizeAxiosInstance.interceptors.response.use(
  (response) => {
    interceptorLoadingElements(false)
    return response
  },
  async (error) => {
    interceptorLoadingElements(false)

    const originalRequest = error.config
    const status = error.response?.status
    const isAuthEndpoint = /\/users\/(login|register|verify|logout|refresh[_-]token)(\?|$)/.test(originalRequest?.url ?? '')

    if ([401, 410].includes(status) && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true

      try {
        await refreshAccessToken()
        return authorizeAxiosInstance(originalRequest)
      } catch (refreshError) {
        if ([401, 403].includes(refreshError.response?.status)) {
          onAuthExpired()
          return Promise.reject(refreshError)
        }
      }
    }

    let errorMessage = error?.message
    if (error?.response?.data?.message) {
      errorMessage = error.response.data.message
    }
    if (error?.response?.status !== 410) {
      toast.error(errorMessage)
    }
    return Promise.reject(error)
  })

export default authorizeAxiosInstance
