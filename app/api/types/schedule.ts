// 진료 목록 항목
export interface ScheduleListVO {
  dgnsid: number
  dgnsrsvdttm: string
  dgnspatname: string
  dgnspatbrth: string
  dgnsmbrname: string
  dgnscentername: string
  dgnscenterid: number
  dgnscenterregioncode: string
  dgnscenterregiondesc: string
  dgnsshpname: string
  dgnsdeptname: string
  dgnsdtrname: string
  dgnsdtrid: number
  dgnsstat: string
  dgnsstatname: string
  dgnspaystat: string
  dgnstype: string
  dgnstypedesc: string
  dgnsitemname: string
  dgnsmemo: string
  dgnspattype: string
  rownum: number
}

// 진료 상세 정보
export interface ScheduleDetailVO {
  dgnsId: string
  dgnsRsvDttm: string
  dgnsStat: string           // 진료 상태 (텍스트: "접수전", "예약 확정" 등)
  dngsShpName: string        // 병원명
  dgnsdeptName: string       // 진료과
  dgnsDtrName: string        // 담당의사
  mpayPayAmt: string         // 진료비
  dgnsMemo: string | null    // 진료 메모
  mdtlTakeMedicine: string | null // 복약정보
  dgnsDeptmemo: string | null // 접수 메모
  pspnList: PspnVO[]         // 처방전 목록
  docsVOList: DocsVO[]       // 제증명 서류 목록
  // 아래는 대시보드에서 추가로 사용하는 필드
  dgnsDttm?: string
  dgnsEndDttm?: string
  mbrId?: number
  nurseId?: number
  nurseName?: string
  nurseTel?: string
}

// 처방전 정보
export interface PspnVO {
  pspnId: string
  pspnDgnsId: string
  pspnUseYon: string
  pspnType: string | null
  pspnHsptName: string
  pspnHsptTel: string
  pspnHsptFax: string
  pspnIssueNo: string | null
  pspnAgentNo: string | null
  pspnPtntName: string
  pspnPtntRegNo: string
  pspnDissNo: string | null
  pspnDtr: string | null
  pspnLicType: string | null
  pspnLicNo: string | null
}

// 제증명 서류
export interface DocsVO {
  docsId: number
  docsFilePath: string
  docsDgnsRsvId: number
  docsType: string           // 0: 진단서, 1: 진료비 영수증, 2: 진료 확인서
  docsTypeDesc: string       // 서류 유형 텍스트
  docsRegDttm: string        // 등록일시
}

// 병원(가맹점) 정보 - swagger ShopVO 기반
export interface HospitalVO {
  shpId: string
  shpName: string
  shpAddr: string
  shpTel: string
  shpStat: string        // 0: 정상, 8: 중지, 9: 해지
  shpStatDesc: string     // 상태 텍스트 (운영중, 점심시간, 운영종료 등)
  shpDept: string         // 병원 진료과 목록 텍스트
  shpFavYon: string
  shpWTime: string
  shpLTime: string
  departments?: MedicalDepartVO[]
}

// 진료과 정보 - swagger MedicalDepartVO 기반
export interface MedicalDepartVO {
  deptId: string
  deptName: string
  hdptShpId: string       // 병원 ID
  hdptSelYon: string      // 병원 진료과목 사용여부 (true/false)
}

// 의사 정보 - swagger DoctorVO 기반
export interface DoctorVO {
  dtrId: string
  dtrName: string
  dtrShpId: string
  dtrRoom: string
  dtrStat: string         // 0: 정상, 8: 중지, 9: 해지
  dtrDepts: string
  dgnsTime?: DoctorTimeVO[]
}

// 의사 진료 시간 - swagger DoctorTimeVO 기반
export interface DoctorTimeVO {
  dtmeId: string
  dtmeDtrId: string
  dtmeHtmeId: string
  htmeDay: string         // 진료요일 (1~7, 월~일)
  htmeFrom: string        // 진료시작 시간
  htmeTo: string          // 진료종료 시간
  htmeType: string        // 0: 진료, 7: 휴일, 8: 점심, 9: 비진료
}

// 병원 휴일 - swagger ShopHolidayVO 기반
export interface ShopHolidayVO {
  shdyId: string
  shdyShpId: string
  shdyFrom: string        // 휴일 시작일
  shdyTo: string          // 휴일 종료일
  shdyTitl: string        // 휴일명
}

// 진료 예약 요청 - swagger InsertDgnsDTO 기반
export interface InsertDgnsDTO {
  dgnsMbrId: number
  dgnsShpId: number
  dgnsDtrId: number
  dgnsDeptId: number
  dgnsRsvDttm: string     // yyyy-MM-dd HH:mm:ss
  dgnsMemo: string
  dgnsMediMemo?: string
  dgnsNurseId?: number
  dgnsType: string         // "U" 등
  dgnsPatId: number
}

