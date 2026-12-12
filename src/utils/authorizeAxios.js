import axios from 'axios'
import { toast } from 'react-toastify'
import { interceptorLoadingElements } from '~/utils/fomatter'

const authorizeAxiosInstance = axios.create()

authorizeAxiosInstance.defaults.timeout = 10000 * 60 *10
authorizeAxiosInstance.defaults.withCredentials = true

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
  (error) => {
    interceptorLoadingElements(false)
    let errosMessage = error?.message
    if (error?.response?.data?.message) {
      errosMessage = error.response.data.message
    }
    if (erros.response?.status !== 410) {
    toast.error(errosMessage)
    }
    return Promise.reject(error)
  })

export default authorizeAxiosInstance
