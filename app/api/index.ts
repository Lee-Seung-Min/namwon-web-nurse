import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

export interface CreateApiOptions {
  baseURL: string
  getToken: () => string | null | undefined
  onUnauthorized: () => void
}

export function createApi(options: CreateApiOptions): AxiosInstance {
  const instance = axios.create({
    baseURL: options.baseURL,
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' }
  })

  // Request 인터셉터: 토큰 자동 주입
  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = options.getToken()
    if (token) {
      config.headers['bizportal-access-token'] = token
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'] // multipart 자동 처리
    }
    return config
  })

  // Response 인터셉터: 401 처리
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        options.onUnauthorized() // 로그아웃 처리
      }
      return Promise.reject(error)
    }
  )

  return instance
}
