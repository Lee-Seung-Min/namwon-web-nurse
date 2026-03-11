import type { AxiosInstance } from 'axios'
import type { ScheduleDetailVO } from '../types/schedule'

// 진료 리스트 항목
export interface NurseDgnsListVO {
  dgnsId: string
  dgnsRsvDttm: string
  dgnsMbrId: string
  mbrName: string
  mdtlCenterId: string | null
  centerName: string
  dgnsShpId: string
  shpName: string
  dgnsDeptId: string
  deptName: string | null
  dgnsDtrId: string
  dtrName: string
}

// 미결제 진료 항목
export interface UnpaidDgnsVO {
  dgnsid: number
  centerid: number
  shpid: number
  mbrname: string
  dgnsrsvdttm: string
  shpname: string
  mbrid: number
  mpayid: number
  centername: string
  payamt: number
}

// 미수령 처방약 항목
export interface UnreceivedDrcpVO {
  dgnsid: number
  dgnsdttm: string
  centerid: number
  dgnsshpid: number
  drcpshpname: string
  dgnsshpname: string
  centername: string
  drcpid: number
  deptname: string
  drcpfindttm: string
  dgnsrsvdttm: string
  mbrname: string
  drcpshpid: number
  mbrid: number
  mbrbrth: string
  pspnid: number
}

// 고위험군 항목
export interface HighRiskMbrVO {
  mbrId: number
  centerId: number
  chkDttm: string
  centerLocation: string
  centerName: string
  patientName: string
  measuredItems: string
  measuredData: string
  status: string
}

export function useDashboardApi() {
  const api = useNuxtApp().$api as AxiosInstance

  return {
    // 진료 리스트 조회
    getDgnsList: (params: { dateFrom: string; dateTo: string }) =>
      api.get<{ dgnsList: NurseDgnsListVO[]; success: boolean }>(
        '/nurse/getNurseDgnsList',
        { params }
      ),

    // 미결제 진료 목록 조회
    getUnpaidDgnsList: () =>
      api.get<{ unpaidDgnsList: UnpaidDgnsVO[]; success: boolean }>(
        '/nurse/getUnpaidDgnsList'
      ),

    // 미수령 처방약 목록 조회
    getUnreceivedDrcpList: () =>
      api.get<{ unreceivedDgnsList: UnreceivedDrcpVO[]; success: boolean }>(
        '/nurse/getUnreceivedDrcpList'
      ),

    // 고위험군 목록 조회
    getHighRiskMbrList: (params: { dateFrom: string; dateTo: string }) =>
      api.get<{ highRiskMbrList: HighRiskMbrVO[]; success: boolean }>(
        '/nurse/getHighRiskMbrList',
        { params }
      ),

    // 진료 상세 조회
    getDgnsDetail: (dgnsId: number) =>
      api.get<{ dgnsDtl: ScheduleDetailVO | null; success: boolean }>('/nurse/getDgnsDtl', { params: { dgnsId } })
  }
}
