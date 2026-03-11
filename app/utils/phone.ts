/**
 * 전화번호 포맷팅 유틸리티
 * - formatPhone: 표시용 포맷팅 (010-1234-5678)
 * - formatPhoneInput: 입력 시 자동 하이픈
 */

export const formatPhone = (phone: string): string => {
  if (!phone) return ''
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return `${cleaned.substring(0, 3)}-${cleaned.substring(3, 7)}-${cleaned.substring(7)}`
  }
  if (cleaned.length === 10) {
    if (cleaned.startsWith('02')) {
      return `${cleaned.substring(0, 2)}-${cleaned.substring(2, 6)}-${cleaned.substring(6)}`
    }
    return `${cleaned.substring(0, 3)}-${cleaned.substring(3, 6)}-${cleaned.substring(6)}`
  }
  if (cleaned.length === 9 && cleaned.startsWith('02')) {
    return `${cleaned.substring(0, 2)}-${cleaned.substring(2, 5)}-${cleaned.substring(5)}`
  }
  return phone
}

export const formatPhoneInput = (value: string): string => {
  const digits = value.replace(/\D/g, '').substring(0, 11)

  if (digits.startsWith('02')) {
    if (digits.length <= 2) return digits
    if (digits.length <= 5) return `${digits.substring(0, 2)}-${digits.substring(2)}`
    if (digits.length <= 9) return `${digits.substring(0, 2)}-${digits.substring(2, 5)}-${digits.substring(5)}`
    return `${digits.substring(0, 2)}-${digits.substring(2, 6)}-${digits.substring(6)}`
  }

  if (digits.length <= 3) return digits
  if (digits.length <= 7) return `${digits.substring(0, 3)}-${digits.substring(3)}`
  return `${digits.substring(0, 3)}-${digits.substring(3, 7)}-${digits.substring(7)}`
}
