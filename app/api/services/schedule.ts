import type { AxiosInstance } from 'axios'
import type {
  ApiResponse,
  ScheduleListVO,
  ScheduleDetailVO,
  HospitalVO,
  MedicalDepartVO,
  DoctorVO,
  DoctorTimeVO,
  ShopHolidayVO,
  InsertDgnsDTO
} from '../types'

export function useScheduleApi() {
  const api = useNuxtApp().$api as AxiosInstance

  return {
    // 진료 목록 조회
    getScheduleList: (params?: {
      searchName?: string
      centerRegion?: string
      centerId?: string
      dgnsStat?: string
      dateFrom?: string
      dateTo?: string
    }) =>
      api.get<{ dgnsList: ScheduleListVO[]; success: boolean }>(
        '/nurse/getDgnsList',
        { params }
      ),

    // 진료 상세 조회
    getScheduleDetail: (dgnsId: number) =>
      api.get<{ dgnsDtl: ScheduleDetailVO | null; success: boolean }>(
        '/nurse/getDgnsDtl',
        { params: { dgnsId } }
      ),

    // 병원 목록 조회 (즐겨찾기/전체)
    getHospitalList: (params: { searchWord?: string; onlyFav?: boolean; mbrId: number }) =>
      api.get<HospitalVO[]>(
        '/nurse/getFavHsptList',
        { params: { searchWord: params.searchWord || '', onlyFav: params.onlyFav ?? true, mbrId: params.mbrId } }
      ),

    // 병원 진료과목 목록 조회
    getDepartmentList: (shpId: number) =>
      api.get<{ resultVO: MedicalDepartVO[] }>(
        '/v1/Shop/selectHospitalDeptList',
        { params: { shpId } }
      ),

    // 해당 진료과 의사 목록 조회
    getDoctorList: (shpId: number, deptId: number) =>
      api.get<{ resultVO: DoctorVO[] }>(
        '/v1/Shop/selectHospitalDoctorList',
        { params: { shpId, deptId } }
      ),

    // 해당 날짜의 의사 시간 리스트
    getAvailableSlots: (params: {
      htmeHsptId: number
      dtmeDtrId: number
      htmeDay: string    // 요일(1~7)
      dtmeDay: string    // yyyy-mm-dd
    }) =>
      api.get<{ resultVO: DoctorTimeVO[] }>(
        '/v1/Shop/uaDgnsDtrTm',
        { params }
      ),

    // 병원 휴일 목록 조회
    getShopHolidayList: (params: {
      shpId: number
      shdyFrom: string
      shdyTo: string
      shdyTitl?: string
    }) =>
      api.get<{ resultVO: ShopHolidayVO[] }>(
        '/v1/Shop/selectShopHolidayList',
        { params: { ...params, shdyTitl: params.shdyTitl || '' } }
      ),

    // 진료 예약 등록 (FormData: diagnosis JSON + symptomImage files)
    createReservation: (data: InsertDgnsDTO, files?: File[]) => {
      const formData = new FormData()
      const diagnosisBlob = new Blob([JSON.stringify(data)], { type: 'application/json' })
      formData.append('diagnosis', diagnosisBlob)
      if (files && files.length > 0) {
        files.forEach(file => formData.append('symptomImage', file))
      }
      return api.post<ApiResponse>('/v1/dgns/uaDgnsRgst', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    },

    // 진료 예약 취소
    cancelReservation: (dgnsId: number) =>
      api.post<ApiResponse>('/nurse/cancelReservation', { dgnsId }),

    // 처방전 이미지 조회
    getPrescriptionImage: (pspnId: number) =>
      api.get('/nurse/getNursePspnImg', { params: { pspnId }, responseType: 'blob' }),

    // 제증명 서류 이미지 조회
    getDocumentImage: (docsId: number) =>
      api.get('/nurse/getNurseDocsImg', { params: { docsId }, responseType: 'blob' })
  }
}
