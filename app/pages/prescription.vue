<template>
  <div class="prescription-set">
    <!-- 검색 영역 -->
    <div class="search-set" id="searchSet">
      <div class="input-group-set">
        <div class="input-set">
          <label>이름</label>
          <input v-model="searchForm.searchName" type="text" />
        </div>
        <div class="select-set">
          <label>읍면동</label>
          <select v-model="searchForm.centerRegion">
            <option value="">전체</option>
            <option v-for="town in townList" :key="town.code" :value="town.code">
              {{ town.name }}
            </option>
          </select>
        </div>
        <div class="select-set">
          <label>경로당</label>
          <select v-model="searchForm.centerId">
            <option :value="undefined">전체</option>
            <option v-for="center in filteredCenterList" :key="center.id" :value="center.id">
              {{ center.name }}
            </option>
          </select>
        </div>
        <div class="select-set">
          <label>정렬기준</label>
          <select>
            <option value="">요청시간순</option>
          </select>
        </div>
      </div>
      <div class="input-group-set">
        <div class="select-set">
          <label>처방상태</label>
          <select v-model="searchForm.drcpStat">
            <option value="">전체</option>
            <option value="0">조제신청</option>
            <option value="1">조제중</option>
            <option value="2">조제완료</option>
            <option value="3">수령완료</option>
            <option value="9">취소</option>
          </select>
        </div>
        <div class="date-set">
          <label>요청시간</label>
          <input ref="dateFromRef" type="text" class="bg-ico-calendar" />
          <span>~</span>
          <input ref="dateToRef" type="text" class="bg-ico-calendar" />
        </div>
      </div>
    </div>
    <div class="button-set">
      <button class="btn-white btn-lg" @click="resetSearch">초기화</button>
      <button class="btn-lg" @click="handleSearch">검색</button>
    </div>

    <!-- 처방 목록 -->
    <div class="grid-set tr-no-border">
      <table class="data-table">
        <thead>
          <tr>
            <th>요청시간</th>
            <th>읍면동</th>
            <th>경로당</th>
            <th>이름</th>
            <th>약국명</th>
            <th>처방상태</th>
            <th>결제</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in prescriptionList" :key="item.drcpid">
            <td class="pre-line">{{ formatRequestDate(item.drcprcptdttm) }}</td>
            <td>{{ item.centerregion }}</td>
            <td>{{ item.centername }}</td>
            <td class="pre-line">{{ item.mbrname }}<br/>({{ formatBirthYear(item.mbrbrth) }}년생)</td>
            <td>{{ item.drcpshpname }}</td>
            <td>
              {{ getDrcpStatName(item.drcpstat) }}
            </td>
            <td>
              <div class="button-set">
                <button class="btn-white btn-sm" @click="openPaymentDialog(item)">결제하기</button>
              </div>
            </td>
          </tr>
          <tr v-if="prescriptionList.length === 0">
            <td colspan="7" class="text-center">처방 목록이 없습니다</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <Teleport to="body">
  <!-- 취소 사유 다이얼로그 -->
  <div class="dialog-set no-pd auto-height" :class="{ on: showReasonDialog }">
    <div class="dialog-bg" @click="showReasonDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>취소 사유</h6>
        <button @click="showReasonDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="message-set">
          <span class="message">{{ cancelReasonText }}</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 결제 다이얼로그 -->
  <div class="dialog-set no-pd bg-dark" :class="{ on: showPaymentDialog }">
    <div class="dialog-bg" @click="showPaymentDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>결제</h6>
        <button @click="showPaymentDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="user-payment-set">
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">경로당</div>
                  <div class="grid-body">{{ selectedPrescription?.centername }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">이름</div>
                  <div class="grid-body">{{ selectedPrescription?.mbrname }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">약국</div>
                  <div class="grid-body">{{ selectedPrescription?.drcpshpname }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">요청 일시</div>
                  <div class="grid-body">{{ selectedPrescription?.drcprcptdttm || '-' }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="payment-set">
            <div class="select-set">
              <label>신용카드/체크카드</label>
              <select v-model="selectedCard">
                <option value="">카드를 선택해주세요</option>
              </select>
            </div>
          </div>
          <div class="button-set">
            <button class="btn-lg" @click="processPayment">
              {{ formatCurrency(selectedPrescription?.drcppaycopay || 0) }} 결제하기
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 알림 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showAlertDialog }">
    <div class="dialog-bg" @click="showAlertDialog = false"></div>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <span class="message">{{ alertMessage }}</span>
          <div class="button-set">
            <button class="btn-lg" @click="showAlertDialog = false">확인</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useNurseApi } from '~/api/services/nurse'
import { usePrescriptionApi } from '~/api/services/prescription'
import type { PrescriptionListVO, TownVO, CenterVO } from '~/api/types'

definePageMeta({
  layout: 'default'
})

const nurseApi = useNurseApi()
const prescriptionApi = usePrescriptionApi()

// 검색 폼
const searchForm = reactive({
  searchName: '',
  centerRegion: '',
  centerId: undefined as number | undefined,
  drcpStat: '',
  dateFrom: '',
  dateTo: ''
})

// 마스터 데이터
const townList = ref<TownVO[]>([])
const centerList = ref<CenterVO[]>([])

// 목록 데이터
const prescriptionList = ref<PrescriptionListVO[]>([])

// 다이얼로그 상태
const showReasonDialog = ref(false)
const showPaymentDialog = ref(false)
const showAlertDialog = ref(false)
const cancelReasonText = ref('')
const alertMessage = ref('')
const selectedPrescription = ref<PrescriptionListVO | null>(null)
const selectedCard = ref('')

// Datepicker refs
const dateFromRef = ref<HTMLInputElement | null>(null)
const dateToRef = ref<HTMLInputElement | null>(null)
let dateFromPicker: any = null
let dateToPicker: any = null

// 경로당 필터링
const filteredCenterList = computed(() => {
  if (!searchForm.centerRegion) return centerList.value
  return centerList.value.filter(c => c.regionCode === searchForm.centerRegion)
})

// 초기 데이터 로드
onMounted(async () => {
  const today = new Date()
  const lastMonth = new Date(today)
  lastMonth.setMonth(lastMonth.getMonth() - 1)
  searchForm.dateFrom = formatDateForInput(lastMonth)
  searchForm.dateTo = formatDateForInput(today)

  // Datepicker 동적 import (클라이언트 사이드에서만 실행)
  const { Datepicker } = await import('vanillajs-datepicker')
  const ko = await import('vanillajs-datepicker/locales/ko')
  Object.assign(Datepicker.locales, ko.default || ko)

  // Datepicker 초기화
  if (dateFromRef.value) {
    dateFromPicker = new Datepicker(dateFromRef.value, {
      autohide: true,
      language: 'ko',
      format: 'yyyy-mm-dd'
    })
    dateFromRef.value.value = searchForm.dateFrom
    dateFromRef.value.addEventListener('changeDate', (e: Event) => {
      const target = e.target as HTMLInputElement
      searchForm.dateFrom = target.value
    })
  }

  if (dateToRef.value) {
    dateToPicker = new Datepicker(dateToRef.value, {
      autohide: true,
      language: 'ko',
      format: 'yyyy-mm-dd'
    })
    dateToRef.value.value = searchForm.dateTo
    dateToRef.value.addEventListener('changeDate', (e: Event) => {
      const target = e.target as HTMLInputElement
      searchForm.dateTo = target.value
    })
  }

  await Promise.all([
    loadTownList(),
    loadCenterList(),
    loadPrescriptionList()
  ])
})

const loadTownList = async () => {
  try {
    const res = await nurseApi.getTownList()
    townList.value = res.data || []
  } catch {
    console.error('읍면동 목록 로드 실패')
  }
}

const loadCenterList = async () => {
  try {
    const res = await nurseApi.getCenterList()
    if (res.data.success) {
      centerList.value = res.data.centerList || []
    }
  } catch {
    console.error('경로당 목록 로드 실패')
  }
}

const loadPrescriptionList = async () => {
  try {
    const res = await prescriptionApi.getPrescriptionList({
      searchName: searchForm.searchName || undefined,
      centerRegion: searchForm.centerRegion || undefined,
      centerId: searchForm.centerId ? String(searchForm.centerId) : undefined,
      drcpStat: searchForm.drcpStat || undefined,
      dateFrom: searchForm.dateFrom || undefined,
      dateTo: searchForm.dateTo || undefined
    })
    if (res.data.success) {
      prescriptionList.value = res.data.DrcpList || []
    }
  } catch {
    alertMessage.value = '처방 목록을 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

const handleSearch = () => {
  loadPrescriptionList()
}

const resetSearch = () => {
  searchForm.searchName = ''
  searchForm.centerRegion = ''
  searchForm.centerId = undefined
  searchForm.drcpStat = ''

  const today = new Date()
  const lastMonth = new Date(today)
  lastMonth.setMonth(lastMonth.getMonth() - 1)
  searchForm.dateFrom = formatDateForInput(lastMonth)
  searchForm.dateTo = formatDateForInput(today)

  // Datepicker 값 업데이트
  if (dateFromPicker) {
    dateFromPicker.setDate(lastMonth)
  }
  if (dateToPicker) {
    dateToPicker.setDate(today)
  }

  loadPrescriptionList()
}

// 취소 사유 보기
const showCancelReason = (reason: string | null) => {
  cancelReasonText.value = reason || '취소 사유가 없습니다'
  showReasonDialog.value = true
}

// 결제 다이얼로그
const openPaymentDialog = (item: PrescriptionListVO) => {
  selectedPrescription.value = item
  selectedCard.value = ''
  showPaymentDialog.value = true
}

const processPayment = () => {
  if (!selectedCard.value) {
    alertMessage.value = '카드를 선택해주세요'
    showAlertDialog.value = true
    return
  }
  // TODO: 결제 API 호출
  showPaymentDialog.value = false
  alertMessage.value = '결제가 완료되었습니다'
  showAlertDialog.value = true
}

// 처방상태 코드 매핑
const DRCP_STAT_MAP: Record<string, string> = {
  '0': '조제신청',
  '1': '조제중',
  '2': '조제완료',
  '3': '수령완료',
  '9': '취소'
}

const getDrcpStatName = (stat: string | undefined): string => {
  if (!stat) return '-'
  return DRCP_STAT_MAP[stat] || stat
}

// 유틸리티 함수
const formatDateForInput = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const formatRequestDate = (dateStr: string | undefined): string => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}년\n${month}월 ${day}일\n${hours}:${minutes}`
}

const formatBirthYear = (birthStr: string | undefined): string => {
  if (!birthStr) return '-'
  return birthStr.substring(0, 4)
}

const formatDateTime = (dateStr: string | undefined): string => {
  if (!dateStr) return '-'
  return dateStr.replace('T', ' ').substring(0, 16)
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ko-KR').format(amount) + '원'
}
</script>

<style scoped>
.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px 8px;
  text-align: center;
  border-bottom: 1px solid var(--color-border);
  min-height: 75px;
}

.data-table th {
  background-color: var(--color-bg-gray);
  font-weight: 500;
}

.data-table td.pre-line {
  white-space: pre-line;
}

.text-center {
  text-align: center;
}

.text-blue {
  color: var(--color-point);
}

.dialog-set .message-set {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
  text-align: center;
}

.dialog-set .message-set .message {
  line-height: 1.5;
}
</style>
