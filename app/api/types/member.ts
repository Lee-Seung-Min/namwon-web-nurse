// 어르신 목록 항목
export interface MemberListVO {
  mbrId: string
  mbrName: string
  mdtlBrth: string | null
  mdtlGndr: string
  mdtlTel: string
  mdtlCenterId: number | null
  centerName: string | null
  centerRegion: string | null
  centerRegionName: string | null
}

// 어르신 기본 정보 (API 응답: MbrGeneralInfolVO)
export interface MemberGeneralInfo {
  mbrId: string
  mbrLoginId: string
  mbrPwd: string
  mbrName: string
  mdtlTel: string              // 전화번호
  mdtlBrth: string             // 생년월일
  mdtlGndr: string             // 성별
  mdtlAddr: string             // 주소
  mdtlAddrDtl: string          // 상세주소
  mdtlFmlyName: string         // 보호자 이름
  mdtlFmlyPhone: string        // 보호자 전화번호
  mdtlFmlyType: string         // 보호자 관계
  mdtlSpecific: string         // 특이사항
  mdtlTakeMedicine: string     // 복용 약물
  centerId: string             // 경로당 ID
  centerName: string           // 경로당 이름
  centerRegion: string         // 경로당 지역 ID
  centerRegionName: string     // 경로당 지역 이름
}

// 어르신 생체 데이터 (API 응답: resultVO)
export interface MemberVitalInfo {
  // 혈압
  mbpSbp: number | null       // 수축기 혈압
  mbrDbp: number | null       // 이완기 혈압
  mbpStat: string | null      // 혈압 상태
  mbpChkDttm: string | null   // 혈압 측정일시
  // 산소포화도
  oxyData: number | null      // 산소포화도
  oxyStat: string | null      // 산소포화도 상태
  oxyChkDttm: string | null   // 산소포화도 측정일시
  // 혈당
  slvlMealBoa: string | null  // 식전/식후
  slvlData: number | null     // 혈당
  slvlStat: string | null     // 혈당 상태
  slvlChkDttm: string | null  // 혈당 측정일시
  // 체온
  tmprData: number | null     // 체온
  tmprChkDttm: string | null  // 체온 측정일시
  // 체중/BMI
  wgtData: number | null      // 체중
  wgtStat: string | null      // 체중 상태
  wgtHeight: number | null    // 키
  wgtBmi: number | null       // BMI
  wgtChkDttm: string | null   // 체중 측정일시
  dateFormat: string | null
}

// 혈압 목록 항목 (BloodPressureVO)
export interface BloodPressureVO {
  mbpId: number
  mbpMbrId: number
  mbpSbp: number          // 수축기 혈압
  mbrDbp: number          // 이완기 혈압
  mbpPuls: number         // 맥박
  mbpStat: string         // 상태
  mbpChkDttm: string      // 측정일시
  mbpRegDttm?: string
  dateFormat?: string
  mbpChkDt?: string
  mbpChkTm?: string
}

// 혈당 목록 항목 (SugarLevelVO)
export interface SugarLevelVO {
  slvlId: number
  slvlMbrId: number
  slvlMealBoa: string     // 식전/식후
  slvlData: number        // 혈당 수치
  slvlStat: string        // 상태
  slvlChkDttm: string     // 측정일시
  slvlRegDttm?: string
  dateFormat?: string
  slvlChkDt?: string
  slvlChkTm?: string
}

// 산소포화도 목록 항목 (OxygenVO)
export interface OxygenVO {
  oxyId: number
  oxyMbrId: number
  oxyData: number         // 산소포화도
  oxyStat: string         // 상태
  oxyChkDttm: string      // 측정일시
  oxyRegDttm?: string
  oxyChkDt?: string
  oxyChkTm?: string
}

// 체중/BMI 목록 항목 (WeightVO)
export interface WeightVO {
  wgtId: number
  wgtMbrId: number
  wgtData: number         // 체중
  wgtHeight: number       // 키
  wgtBmi: number          // BMI
  wgtStat: string         // 상태
  wgtChkDttm: string      // 측정일시
  wgtRegDttm?: string
  dateFormat?: string
  wgtChkDt?: string
  wgtChkTm?: string
}

// 체온 목록 항목 (TemperatureVO)
export interface TemperatureVO {
  tmprId: number
  tmprMbrId: number
  tmprData: number        // 체온
  tmprSatu?: number       // 산소포화도
  tmprStat?: string       // 상태
  tmprChkDttm: string     // 측정일시
  tmprRegDttm?: string
  dateFormat?: string
  tmprChkDt?: string
  tmprChkTm?: string
}

// 생체 데이터 차트 항목
export interface VitalChartData {
  date: string
  value: number
}

// 약수령 동의서 항목
export interface ConsentVO {
  consentId: number
  mbrId: number
  agentName: string
  agentPhone: string
  agentBirthdate: string | null
  agentRelation: string
  filePath: string | null
  signedDate: string
  regDateTime: string
  agreed: boolean
}

// 결제 카드 정보
export interface PaymentCardVO {
  cardId: number
  cardName: string
  cardNumber: string
  isDefault: boolean
  owner: string
}

// 읍면동 정보
export interface TownVO {
  code: string
  name: string
  desc: string
}

// 경로당 정보
export interface CenterVO {
  id: number
  code: string
  name: string
  regionCode: string
  region: string
  address: string
  state: string
  managerName: string
  managerPhone: string
  remark: string
  createdAt: string
  updatedAt: string
  hub: boolean
}

// 어르신 등록 요청 (ParamMbrGeneralInfoVO)
export interface InsertMemberRequest {
  mbrId?: string              // 회원ID (수정 시 사용)
  mbrName: string             // 회원 이름
  mbrPwd: string              // 회원 비밀번호
  mdtlBrth: string            // 회원 생년월일 (YYYY-MM-DD)
  mdtlGndr: string            // 회원 성별 (M/F/O)
  mdtlCenterId: string        // 회원 소속 경로당 ID
  mdtlTel: string             // 회원 연락처
  mdtlZip?: string            // 회원 우편번호
  mdtlAddr?: string           // 회원 주소
  mdtlAddrDtl?: string        // 회원 상세주소
  mdtlFmlyName?: string       // 회원 보호자 이름
  mdtlFmlyType?: string       // 회원 보호자 관계
  mdtlFmlyPhone?: string      // 회원 보호자 연락처
  mdtlSpecific?: string       // 회원 특이사항 (의학적 특이사항)
  mdtlTakeMedicine?: string   // 회원 복용약물
}

// 보호자 관계 타입
export interface FamilyTypeVO {
  code: string
  name: string
  useyon: string
  desc: string
}
