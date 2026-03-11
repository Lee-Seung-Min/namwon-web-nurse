import type { AxiosInstance } from 'axios'
import type {
  ApiResponse,
  TermsListResponse,
  MemberListVO,
  MemberGeneralInfo,
  MemberVitalInfo,
  ConsentVO,
  TownVO,
  CenterVO,
  InsertMemberRequest,
  FamilyTypeVO,
  BloodPressureVO,
  SugarLevelVO,
  OxygenVO,
  WeightVO,
  TemperatureVO,
  NurseVO
} from '../types'

export function useNurseApi() {
  const api = useNuxtApp().$api as AxiosInstance

  return {
    // 약관 목록 조회
    getTermsList: () =>
      api.get<TermsListResponse>('/nurse/getNurseTermsList'),

    // 약관 동의 저장
    saveTermsAgree: (trmsIds: number[]) =>
      api.post<ApiResponse>('/nurse/saveNurseTermsAgree', trmsIds),

    // 방문 간호사 정보 조회
    getNurseInfo: () =>
      api.get<NurseVO>('/nurse/getNurseInfo'),

    // 읍면동 조회
    getTownList: () =>
      api.get<TownVO[]>('/nurse/getTownList'),

    // 경로당 목록 조회
    getCenterList: () =>
      api.get<{ centerList: CenterVO[]; success: boolean }>('/nurse/getNurseCenterList'),

    // 어르신 목록 조회
    getMemberList: (params?: {
      searchName?: string
      cdtlCode?: string
      centerId?: number
      sortType?: string
      page?: number
      size?: number
    }) =>
      api.get<{ memberList: MemberListVO[]; totalCount: number; success: boolean }>(
        '/nurse/getNurseMemberList',
        { params }
      ),

    // 어르신 기본정보 상세 조회
    getMemberGeneralInfo: (mbrId: number) =>
      api.get<{ memberInfo?: MemberGeneralInfo; resultVO?: MemberGeneralInfo; success?: boolean; code?: number }>(
        '/nurse/getMbrGeneralInfo',
        { params: { mbrId } }
      ),

    // 어르신 생체데이터 통합 조회
    getMemberVitalInfo: (mbrId: number) =>
      api.get<{ resultVO: MemberVitalInfo; success?: boolean; code?: number }>(
        '/nurse/getMbrVitalInfo',
        { params: { mbrId } }
      ),

    // 어르신 약수령 동의서 목록 조회
    getConsentList: (mbrId: number) =>
      api.get<{ resultVO: ConsentVO[]; code: number; message: string }>(
        '/nurse/getConsentList',
        { params: { mbrId } }
      ),

    // 동의서 이미지 조회
    getConsentImage: (consentId: number, mbrId: number) =>
      api.get(`/nurse/${consentId}/image`, {
        params: { mbrId },
        responseType: 'blob'
      }),

    // 어르신 신규 등록
    insertMember: (data: InsertMemberRequest) =>
      api.post<boolean | { success: boolean; message?: string }>('/nurse/insertMemberByNurse', data),

    // 간호사 리스트 조회
    getNurseList: () =>
      api.post<NurseVO[]>('/nurse/getNurseList'),

    // 보호자 관계 정보 조회
    getFamilyTypeList: () =>
      api.get<FamilyTypeVO[]>('/nurse/getFmlyTypeList'),

    // 어르신 기본정보 수정
    updateMemberInfo: (data: Partial<InsertMemberRequest> & { mbrId: string }) =>
      api.post<ApiResponse>('/nurse/updateMbrDtlByNurse', data),

    // 혈압 목록 조회
    getBpList: (params: { mbrId: number; strtDt: string; endDt: string }) =>
      api.get<BloodPressureVO[]>('/nurse/getBpList', { params }),

    // 혈당 목록 조회
    getBsList: (params: { mbrId: number; strtDt: string; endDt: string }) =>
      api.get<SugarLevelVO[]>('/nurse/getBsList', { params }),

    // 산소포화도 목록 조회
    getOxygenList: (params: { mbrId: number; strtDt: string; endDt: string }) =>
      api.get<OxygenVO[]>('/nurse/getOxygenList', { params }),

    // 체중/BMI 목록 조회
    getWgtList: (params: { mbrId: number; strtDt: string; endDt: string }) =>
      api.get<WeightVO[]>('/nurse/getWgtList', { params }),

    // 체온 목록 조회
    getTemperatureList: (params: { mbrId: number; strtDt: string; endDt: string }) =>
      api.get<TemperatureVO[]>('/nurse/getTemperatureList', { params }),

    // 로그인 상태 비밀번호 변경
    changeNursePwd: (data: { currentPassword: string; newPassword: string }) =>
      api.post<ApiResponse>('/nurse/changeNursePwd', data),

    // 간호사 정보 수정
    updateNurseInfo: (data: Pick<NurseVO, 'nurseName' | 'nurseBrth' | 'nurseEmail' | 'nurseTel' | 'nurseGndr' | 'nurseAddr' | 'nurseAddrDtl'>) =>
      api.post<ApiResponse>('/nurse/updateNurseInfo', data),

    // 어르신 일괄등록 템플릿 다운로드
    downloadMemberTemplateExcel: () =>
      api.get('/nurse/downloadMemberTemplateExcel', { responseType: 'blob' }),

    // 어르신 일괄등록 엑셀 업로드
    insertMemberExcelByNurse: (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      return api.post<ApiResponse>('/nurse/insertMemberExcelByNurse', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    }
  }
}
