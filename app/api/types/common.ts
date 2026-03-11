// 공통 API 응답 타입
export interface ApiResponse<T = unknown> {
  success: boolean
  code: number
  message: string
  messageKey?: string
  detailMessage?: string
  errorType?: string
  data: T
}

export interface ApiError {
  success: boolean
  code: number
  message: string
  detailMessage?: string
  errorType?: string
  data?: unknown
}
