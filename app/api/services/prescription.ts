import type { AxiosInstance } from 'axios'
import type {
  ApiResponse,
  PrescriptionListVO,
  NurseMbrPayListVO,
  NurseMbrPayDetailVO
} from '../types'

export function usePrescriptionApi() {
  const api = useNuxtApp().$api as AxiosInstance

  return {
    // 처방 목록 조회
    getPrescriptionList: (params?: {
      searchName?: string
      centerRegion?: string
      centerId?: string
      drcpStat?: string
      dateFrom?: string
      dateTo?: string
    }) =>
      api.get<{ DrcpList: PrescriptionListVO[]; success: boolean }>(
        '/nurse/getDrcpList',
        { params }
      ),

    // 처방 상태별 카운트 조회
    getPrescriptionCount: () =>
      api.get<{ counts: Record<string, number>; success: boolean }>('/nurse/getPrescriptionCount'),

    // 약 수령 처리
    confirmPickup: (drcpId: number, pinCode: string) =>
      api.post<ApiResponse>('/nurse/confirmPickup', { drcpId, pinCode })
  }
}

export function usePaymentApi() {
  const api = useNuxtApp().$api as AxiosInstance

  return {
    // 결제 목록 조회
    getMbrPayList: (params?: {
      dateFrom?: string
      dateTo?: string
      searchWord?: string
      centerRegion?: string
      centerId?: number
      payStat?: string
    }) =>
      api.get<{ mbrPayList: NurseMbrPayListVO[]; success: boolean }>(
        '/nurse/getMbrPayList',
        { params }
      ),

    // 결제 상세 조회
    getMbrPayDetail: (mpayId: number) =>
      api.get<{ mbrPayDetail: NurseMbrPayDetailVO; success: boolean }>(
        '/nurse/getMbrPayDetail',
        { params: { mpayId } }
      ),

    // 영수증 파일 업로드 (여러 개)
    uploadMbrPayReceipt: (mpayId: number, receiptFiles: File[]) => {
      const formData = new FormData()
      receiptFiles.forEach(file => {
        formData.append('receiptFile', file)
      })
      return api.post<ApiResponse>(
        '/nurse/uploadMbrPayReceipt',
        formData,
        {
          params: { mpayId },
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
    },

    // 영수증 파일 조회
    getMbrPayReceiptFile: (mpayId: number) =>
      api.get<Blob>(
        '/nurse/getMbrPayReceiptFile',
        { params: { mpayId }, responseType: 'blob' as any }
      )
  }
}
