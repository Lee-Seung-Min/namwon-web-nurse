// 로그인 요청
export interface LoginRequest {
  loginId: string
  loginPw: string
}

// 로그인 응답 (사용자 정보)
export interface NurseVO {
  nurseId: number
  nurseLoginid: string
  nursePwd: string | null
  nurseName: string
  nurseBrth: string
  nurseEmail: string
  nurseTel: string
  nurseGndr: 'M' | 'F' | 'O'
  nurseAddr: string
  nurseAddrDtl: string
  nurseRegDttm: string
  nurseStat: string
  nurseSign: string | null
  nursePinNo: string | null
}

// 회원가입 요청
export interface JoinNurseRequest {
  nurseLoginid: string
  nursePwd: string
  nurseName: string
  nurseBrth: string
  nurseEmail: string
  nurseTel: string
  nurseGndr: 'M' | 'F' | 'O'
  nurseAddr: string
  nurseAddrDtl: string
}

// 비밀번호 재설정 이메일 확인 응답
export interface CheckEmailResponse {
  result: number
}

// 비밀번호 변경 응답
export interface ChangePasswordResponse {
  result: boolean
}

// UUID 체크 응답 (비밀번호 재설정 페이지 로딩시)
export interface CheckUUIDResponse {
  nurseId: number
}
