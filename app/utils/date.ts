/**
 * 날짜 유틸리티 함수
 */

/**
 * Date 객체를 YYYY-MM-DD 형식 문자열로 변환
 */
export const formatDateToYMD = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Date 객체를 YYYY-MM-DD HH:mm 형식 문자열로 변환
 */
export const formatDateToYMDHM = (date: Date): string => {
  const ymd = formatDateToYMD(date)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${ymd} ${hours}:${minutes}`
}

/**
 * 오늘 날짜를 YYYY-MM-DD 형식으로 반환
 */
export const getTodayYMD = (): string => {
  return formatDateToYMD(new Date())
}

/**
 * N개월 전 날짜를 YYYY-MM-DD 형식으로 반환
 */
export const getMonthsAgoYMD = (months: number): string => {
  const date = new Date()
  date.setMonth(date.getMonth() - months)
  return formatDateToYMD(date)
}

/**
 * N년 전 날짜를 YYYY-MM-DD 형식으로 반환
 */
export const getYearsAgoYMD = (years: number): string => {
  const date = new Date()
  date.setFullYear(date.getFullYear() - years)
  return formatDateToYMD(date)
}

/**
 * 기간에 따른 시작일/종료일 반환
 * @param period - '3month' | '6month' | '1year'
 */
export const getDateRangeByPeriod = (period: string): { strtDt: string; endDt: string } => {
  const endDt = getTodayYMD()
  let strtDt: string

  switch (period) {
    case '6month':
      strtDt = getMonthsAgoYMD(6)
      break
    case '1year':
      strtDt = getYearsAgoYMD(1)
      break
    default: // 3month
      strtDt = getMonthsAgoYMD(3)
  }

  return { strtDt, endDt }
}
