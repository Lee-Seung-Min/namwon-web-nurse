// 약관 항목
export interface TermsVO {
  rowNum: number | null
  trmsId: string
  trmsName: string
  trmsPath: string
  trmsUseYon: 'Y' | 'N'
  trmsUseYonDesc: string | null
  trmsCode: string
  trmsTitl: string | null
  trmsDesc: string | null
  trmsRegDttm: string | null
  trmsRegUsr: string | null
  trmsRegUsrName: string | null
  trmsUpdtDttm: string | null
  trmsUpdtUsr: string | null
  trmsUpdtUsrName: string | null
  dateFormat: string | null
  agrYon: 'Y' | 'N'
  agrDttm: string | null
  agrCnclDttm: string | null
}

// 약관 목록 응답
export interface TermsListResponse {
  allAgreed: boolean
  terms: TermsVO[]
  nurseId: number
}

// 약관 동의 저장 요청
export type SaveTermsAgreeRequest = number[]
