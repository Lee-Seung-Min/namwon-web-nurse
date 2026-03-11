<template>
  <div class="payment-set">
    <!-- 검색 영역 -->
    <div class="search-set">
      <div class="input-group-set">
        <div class="input-set">
          <label>기관명 또는 이름</label>
          <input v-model="searchForm.searchWord" type="text" placeholder="기관명 또는 이름 검색" />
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
          <select v-model="searchForm.sortType">
            <option value="">결제요청시간순</option>
          </select>
        </div>
      </div>
      <div class="input-group-set">
        <div class="select-set">
          <label>결제상태</label>
          <select v-model="searchForm.payStat">
            <option value="">전체</option>
            <option value="0">결제전</option>
            <option value="5">결제완료</option>
            <option value="7">승인거절</option>
            <option value="8">승인취소</option>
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

    <!-- 결제 목록 -->
    <div class="grid-set tr-no-border">
      <table class="data-table">
        <thead>
          <tr>
            <th>결제요청시간</th>
            <th>위치</th>
            <th>경로당</th>
            <th>이름</th>
            <th>내역</th>
            <th>결제상태</th>
            <th>금액</th>
            <th>상세</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in displayList" :key="item.mpayId">
            <td class="pre-line">{{ formatRequestDate(item.payReqDttm) }}</td>
            <td>{{ item.centerRegionDesc }}</td>
            <td>{{ item.centerName }}</td>
            <td>{{ item.mbrNameWithBirthYear }}</td>
            <td>{{ item.payItemName }}</td>
            <td>
              <span class="tag border" :class="getStatusClass(item.payStatDesc)">
                {{ item.payStatDesc }}
              </span>
            </td>
            <td>{{ item.payAmt != null ? formatCurrency(item.payAmt) : '-' }}</td>
            <td>
              <div class="button-set">
                <button class="btn-white btn-sm" @click="openDetailDialog(item.mpayId)">보기</button>
              </div>
            </td>
          </tr>
          <tr v-if="paymentList.length === 0">
            <td colspan="8" class="text-center">결제 내역이 없습니다</td>
          </tr>
        </tbody>
      </table>
      <div v-if="hasMore" class="grid-footer">
        <a href="#" @click.prevent="loadMore">더보기</a>
      </div>
    </div>
  </div>

  <Teleport to="body">
  <!-- 결제 상세 다이얼로그 -->
  <div class="dialog-set no-pd md-lg bg-dark" :class="{ on: showDetailDialog }">
    <div class="dialog-bg" @click="showDetailDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>결제 상세</h6>
        <button @click="showDetailDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="payment-detail-set" v-if="paymentDetail">
          <!-- 진료 정보 -->
          <div class="title">
            <i class="ico-file2"></i>
            <span class="text-xl text-bold">진료 정보</span>
          </div>
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">어르신</div>
                  <div class="grid-body">{{ paymentDetail.mbrNameWithBirthYear || paymentDetail.mbrName }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">경로당명</div>
                  <div class="grid-body">{{ paymentDetail.centerName || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">진료 일시</div>
                  <div class="grid-body">{{ paymentDetail.dgnsDttm || paymentDetail.dgnsRsvDttm || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">진료 병원</div>
                  <div class="grid-body">{{ paymentDetail.payItemName || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">진료과</div>
                  <div class="grid-body">-</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">결제 상태</div>
                  <div class="grid-body" :class="getStatusTextClass(paymentDetail.payStatDesc)">{{ paymentDetail.payStatDesc || '-' }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 결제 정보 -->
          <div class="title">
            <i class="ico-card"></i>
            <span class="text-xl text-bold">결제 정보</span>
          </div>
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">결제 금액</div>
                  <div class="grid-body">{{ paymentDetail.payAmt != null ? formatCurrency(paymentDetail.payAmt) : '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">승인번호</div>
                  <div class="grid-body">{{ paymentDetail.payNo || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">결제 정보</div>
                  <div class="grid-body">{{ paymentDetail.payMthdDesc || '-' }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 영수증 첨부 -->
          <div class="title">
            <i class="ico-clip"></i>
            <span class="text-xl text-bold">영수증 첨부</span>
          </div>
          <div class="file-group-set">
            <div class="file-set">
              <input
                :class="{ empty: !receiptFileName, 'bg-ico-file': !!receiptFileName }"
                type="text"
                readonly
                :value="receiptFileName"
              />
              <i v-if="receiptFileName" class="ico-close" @click="clearReceipt"></i>
              <div class="button-set">
                <button v-if="paymentDetail?.receiptFile && !receiptFile" class="btn-white" @click="previewReceipt">보기</button>
                <button class="btn-white" @click="triggerFileInput">파일 첨부</button>
              </div>
              <input
                ref="fileInputRef"
                type="file"
                accept="image/*,.pdf"
                style="display: none"
                @change="handleFileChange"
              />
            </div>
          </div>
          <div class="button-set">
            <button class="btn-lg" @click="saveReceipt">저장</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 알림 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showAlertDialog }">
    <div class="dialog-bg" @click="closeAlert"></div>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <span class="message">{{ alertMessage }}</span>
          <div class="button-set">
            <button class="btn-lg" @click="closeAlert">확인</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useNurseApi } from '~/api/services/nurse'
import { usePaymentApi } from '~/api/services/prescription'
import type { NurseMbrPayListVO, NurseMbrPayDetailVO, TownVO, CenterVO } from '~/api/types'

definePageMeta({
  layout: 'default'
})

const nurseApi = useNurseApi()
const paymentApi = usePaymentApi()

// 검색 폼
const searchForm = reactive({
  searchWord: '',
  centerRegion: '',
  centerId: undefined as number | undefined,
  payStat: '',
  sortType: '',
  dateFrom: '',
  dateTo: ''
})

// 마스터 데이터
const townList = ref<TownVO[]>([])
const centerList = ref<CenterVO[]>([])

// 목록 데이터
const paymentList = ref<NurseMbrPayListVO[]>([])
const PAGE_SIZE = 30
const displayCount = ref(PAGE_SIZE)

// 상세 팝업
const showDetailDialog = ref(false)
const paymentDetail = ref<NurseMbrPayDetailVO | null>(null)

// 영수증 파일 (1건)
const receiptFile = ref<File | null>(null)
const receiptFileName = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)

// Datepicker refs
const dateFromRef = ref<HTMLInputElement | null>(null)
const dateToRef = ref<HTMLInputElement | null>(null)
let dateFromPicker: any = null
let dateToPicker: any = null

// 다이얼로그 상태
const showAlertDialog = ref(false)
const alertMessage = ref('')
const alertCallback = ref<(() => void) | null>(null)

// 경로당 필터링
const filteredCenterList = computed(() => {
  if (!searchForm.centerRegion) return centerList.value
  return centerList.value.filter(c => c.regionCode === searchForm.centerRegion)
})

// 표시할 목록 (페이지네이션)
const displayList = computed(() => {
  return paymentList.value.slice(0, displayCount.value)
})

// 더보기 여부
const hasMore = computed(() => {
  return displayCount.value < paymentList.value.length
})

// 초기 데이터 로드
onMounted(async () => {
  const today = new Date()
  const lastMonth = new Date(today)
  lastMonth.setMonth(lastMonth.getMonth() - 1)
  searchForm.dateFrom = formatDateForInput(lastMonth)
  searchForm.dateTo = formatDateForInput(today)

  // Datepicker 동적 import
  const { Datepicker } = await import('vanillajs-datepicker')
  const ko = await import('vanillajs-datepicker/locales/ko')
  Object.assign(Datepicker.locales, ko.default || ko)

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
    loadPaymentList()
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

const loadPaymentList = async () => {
  try {
    const res = await paymentApi.getMbrPayList({
      searchWord: searchForm.searchWord || undefined,
      centerRegion: searchForm.centerRegion || undefined,
      centerId: searchForm.centerId,
      payStat: searchForm.payStat || undefined,
      dateFrom: searchForm.dateFrom || undefined,
      dateTo: searchForm.dateTo || undefined
    })
    if (res.data.success) {
      paymentList.value = res.data.mbrPayList || []
      displayCount.value = PAGE_SIZE
    }
  } catch {
    showAlert('결제 목록을 불러오는데 실패했습니다')
  }
}

const handleSearch = () => {
  loadPaymentList()
}

const resetSearch = () => {
  searchForm.searchWord = ''
  searchForm.centerRegion = ''
  searchForm.centerId = undefined
  searchForm.payStat = ''
  searchForm.sortType = ''

  const today = new Date()
  const lastMonth = new Date(today)
  lastMonth.setMonth(lastMonth.getMonth() - 1)
  searchForm.dateFrom = formatDateForInput(lastMonth)
  searchForm.dateTo = formatDateForInput(today)

  if (dateFromPicker) {
    dateFromPicker.setDate(lastMonth)
  }
  if (dateToPicker) {
    dateToPicker.setDate(today)
  }

  loadPaymentList()
}

const loadMore = () => {
  displayCount.value += PAGE_SIZE
}

// 상세 팝업 열기
const openDetailDialog = async (mpayId: number) => {
  try {
    const res = await paymentApi.getMbrPayDetail(mpayId)
    if (res.data.success) {
      paymentDetail.value = res.data.mbrPayDetail
      // 영수증 초기화
      receiptFile.value = null
      receiptFileName.value = paymentDetail.value?.receiptFile || ''
      showDetailDialog.value = true
    }
  } catch {
    showAlert('결제 상세 정보를 불러오는데 실패했습니다')
  }
}

// 영수증 파일 처리 (1건)
const clearReceipt = () => {
  receiptFile.value = null
  receiptFileName.value = ''
}

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    receiptFile.value = file
    receiptFileName.value = file.name
  }
  target.value = ''
}

const previewReceipt = async () => {
  if (!paymentDetail.value?.mpayId) return
  try {
    const res = await paymentApi.getMbrPayReceiptFile(paymentDetail.value.mpayId)
    const blob = res.data as Blob
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  } catch {
    showAlert('영수증을 불러오는데 실패했습니다')
  }
}

const saveReceipt = async () => {
  if (!paymentDetail.value?.mpayId) return

  if (!receiptFile.value) {
    showAlert('첨부할 영수증 파일을 선택해주세요')
    return
  }

  try {
    const res = await paymentApi.uploadMbrPayReceipt(paymentDetail.value.mpayId, [receiptFile.value])
    if (res.data.success) {
      showAlert('영수증이 저장되었습니다', () => {
        showDetailDialog.value = false
        loadPaymentList()
      })
    } else {
      showAlert('영수증 저장에 실패했습니다')
    }
  } catch {
    showAlert('영수증 저장 중 오류가 발생했습니다')
  }
}

// 알림 다이얼로그
const showAlert = (message: string, callback?: () => void) => {
  alertMessage.value = message
  alertCallback.value = callback || null
  showAlertDialog.value = true
}

const closeAlert = () => {
  showAlertDialog.value = false
  if (alertCallback.value) {
    alertCallback.value()
    alertCallback.value = null
  }
}

// 상태 클래스 (태그용)
const getStatusClass = (statDesc: string | undefined): string => {
  switch (statDesc) {
    case '결제전': return 'tag-white'
    case '결제완료': return 'tag-blue'
    case '승인거절':
    case '취소': return 'tag-red'
    case '승인취소': return 'tag-gray'
    default: return ''
  }
}

// 상태 텍스트 색상 (상세 팝업용)
const getStatusTextClass = (statDesc: string | undefined): string => {
  switch (statDesc) {
    case '결제전': return 'text-blue'
    case '결제완료': return 'text-green'
    case '승인거절':
    case '취소': return 'text-red'
    default: return ''
  }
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

.text-green {
  color: #2ecc71;
}

.text-red {
  color: #e74c3c;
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
