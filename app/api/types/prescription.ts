// 처방 목록 항목
export interface PrescriptionListVO {
  drcpid: number
  drcprcptdttm: string          // 요청시간
  centerregioncode: string      // 읍면동 코드
  centerregion: string           // 읍면동 이름
  centername: string             // 경로당
  mbrname: string                // 이름
  mbrbrth: string                // 생년월일
  drcpshpname: string            // 약국명
  drcpstat: string               // 처방상태 코드
  drcppaycopay: number           // 금액
}

// 처방 상세 정보
export interface PrescriptionDetailVO {
  drcpId: number
  dgnsId: number
  mbrId: number
  mbrName: string
  centerId: number
  centerName: string
  pharmacyId: number
  pharmacyName: string
  shpName: string
  deptName: string
  dtrName: string
  dgnsDttm: string
  drcpStat: string
  payAmt: number
}

// 결제 목록 항목
export interface NurseMbrPayListVO {
  mpayId: number
  payReqDttm: string
  centerRegionCode: string
  centerRegionDesc: string
  centerId: number
  centerName: string
  mbrId: number
  mbrName: string
  mbrBrth: string
  mbrNameWithBirthYear: string
  payItemName: string
  payStat: string
  payStatDesc: string
  payAmt: number
  payMthd: string
  payMthdDesc: string
  dgnsId: number
  drcpId: number
}

// 결제 상세 정보
export interface NurseMbrPayDetailVO {
  mpayId: number
  payReqDttm: string
  payDttm: string
  payCnclDttm: string
  payStat: string
  payStatDesc: string
  payAmt: number
  payMthd: string
  payMthdDesc: string
  payNo: string
  cnclNo: string
  orderNo: string
  tno: string
  payItemName: string
  receiptFile: string
  centerRegionDesc: string
  centerName: string
  mbrName: string
  mbrNameWithBirthYear: string
  dgnsId: number
  dgnsRsvDttm: string
  dgnsDttm: string
  dgnsPay: number
  dgnsFee: number
  drcpId: number
  drcpFinDttm: string
  drcpPay: number
  drcpFee: number
}
