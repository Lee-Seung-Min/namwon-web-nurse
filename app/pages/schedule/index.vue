<template>
  <div class="schedule-set">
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
          <select v-model="searchForm.sortBy">
            <option value="">진료일정순</option>
          </select>
        </div>
      </div>
      <div class="input-group-set">
        <div class="select-set">
          <label>진료상태</label>
          <select v-model="searchForm.dgnsStat">
            <option value="">전체</option>
            <option value="0">접수전</option>
            <option value="3">예약 확정</option>
            <option value="5">진료중</option>
            <option value="7">진료완료</option>
            <option value="9">예약 취소</option>
          </select>
        </div>
        <div class="date-set">
          <label>진료기간</label>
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

    <!-- 진료 목록 -->
    <div class="grid-set tr-no-border">
      <div class="button-set">
        <button class="btn-sm" @click="navigateTo('/schedule/reservation')">신규 예약</button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>진료일정</th>
            <th>읍면동</th>
            <th>경로당</th>
            <th>이름</th>
            <th>병원</th>
            <th>진료 상태</th>
            <th>상세</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="schedule in scheduleList" :key="schedule.dgnsid">
            <td class="pre-line">{{ formatScheduleDate(schedule.dgnsrsvdttm) }}</td>
            <td>{{ schedule.dgnscenterregiondesc }}</td>
            <td>{{ schedule.dgnscentername }}</td>
            <td class="pre-line">{{ schedule.dgnsmbrname }}<br/>({{ formatBirthYear(schedule.dgnspatbrth) }}년생)</td>
            <td>{{ schedule.dgnsshpname }}</td>
            <td>
              <span class="tag border" :class="getStatusClass(schedule.dgnsstat)">
                {{ getStatusName(schedule.dgnsstat) }}
              </span>
            </td>
            <td>
              <div class="button-set">
                <button class="btn-sm btn-white" @click="openDetailDialog(schedule.dgnsid)">보기</button>
              </div>
            </td>
          </tr>
          <tr v-if="scheduleList.length === 0">
            <td colspan="7" class="text-center">진료 일정이 없습니다</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <Teleport to="body">
  <!-- 진료 상세 다이얼로그 -->
  <div class="dialog-set md-lg no-pd bg-dark" :class="{ on: showDetailDialog }">
    <div class="dialog-bg" @click="showDetailDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>진료 상세 정보</h6>
        <button @click="showDetailDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="schedule-detail-set">
          <div class="title">
            <i class="ico-file2"></i>
            <span class="text-xl">진료 정보</span>
          </div>
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">진료 예약 일시</div>
                  <div class="grid-body">
                    {{ scheduleDetail?.dgnsRsvDttm || '-' }}
                  </div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">진료 상태</div>
                  <div class="grid-body">
                    <span :class="getStatusTextClass(scheduleDetail?.dgnsStat)">
                      {{ scheduleDetail?.dgnsStat || '-' }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">병원명</div>
                  <div class="grid-body">{{ scheduleDetail?.dngsShpName || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">진료과</div>
                  <div class="grid-body">{{ scheduleDetail?.dgnsdeptName || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">담당의사</div>
                  <div class="grid-body">{{ scheduleDetail?.dgnsDtrName || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">진료비</div>
                  <div class="grid-body">{{ scheduleDetail?.mpayPayAmt && scheduleDetail.mpayPayAmt !== '0' ? formatCurrency(Number(scheduleDetail.mpayPayAmt)) : '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">접수 메모</div>
                  <div class="grid-body">{{ scheduleDetail?.dgnsDeptmemo || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">복약 정보</div>
                  <div class="grid-body">{{ scheduleDetail?.mdtlTakeMedicine || '-' }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="title">
            <i class="ico-file2"></i>
            <span class="text-xl">진료 메모</span>
          </div>
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <div class="grid-row">
                <div class="grid-data no-head">
                  <div class="grid-body">{{ scheduleDetail?.dgnsMemo || '-' }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="title">
            <i class="ico-clip"></i>
            <span class="text-xl">처방전</span>
          </div>
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <template v-if="scheduleDetail?.pspnList && scheduleDetail.pspnList.length > 0">
                <div v-for="pspn in scheduleDetail.pspnList" :key="pspn.pspnId" class="grid-row">
                  <div class="grid-data">
                    <div class="grid-head">처방전</div>
                    <div class="grid-body">
                      <span class="w-1">{{ pspn.pspnHsptName }} · {{ pspn.pspnPtntName }}</span>
                      <div class="button-set">
                        <button class="btn-dark btn-sm" @click="viewPrescription(Number(pspn.pspnId))">보기</button>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
              <template v-else>
                <div class="grid-row">
                  <div class="grid-data">
                    <div class="grid-head">처방전</div>
                    <div class="grid-body">
                      <span class="w-1">-</span>
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </div>

          <div class="title">
            <i class="ico-clip"></i>
            <span class="text-xl">제증명 서류</span>
          </div>
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <template v-if="scheduleDetail?.docsVOList && scheduleDetail.docsVOList.length > 0">
                <div v-for="doc in scheduleDetail.docsVOList" :key="doc.docsId" class="grid-row">
                  <div class="grid-data">
                    <div class="grid-head">{{ doc.docsTypeDesc }}</div>
                    <div class="grid-body">
                      <span class="w-1">발급 {{ formatDateOnly(doc.docsRegDttm) }}</span>
                      <div class="button-set">
                        <button class="btn-dark btn-sm" @click="viewDocument(doc.docsId)">보기</button>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
              <template v-else>
                <div class="grid-row">
                  <div class="grid-data">
                    <div class="grid-head">진단서</div>
                    <div class="grid-body">
                      <span class="w-1">-</span>
                    </div>
                  </div>
                </div>
                <div class="grid-row">
                  <div class="grid-data">
                    <div class="grid-head">진료확인서</div>
                    <div class="grid-body">
                      <span class="w-1">-</span>
                    </div>
                  </div>
                </div>
              </template>
            </div>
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
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#9ca3af">
            <path d="M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 .2 40.1S486.3 480 472 480L40 480c-14.3 0-27.6-7.7-34.7-20.1s-7-27.8 .2-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24l0 112c0 13.3 10.7 24 24 24s24-10.7 24-24l0-112c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z" />
          </svg>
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
import { useScheduleApi } from '~/api/services/schedule'
import { formatPhone } from '~/utils/phone'
import type { ScheduleListVO, ScheduleDetailVO, TownVO, CenterVO } from '~/api/types'

definePageMeta({
  layout: 'default'
})

const nurseApi = useNurseApi()
const scheduleApi = useScheduleApi()

// 검색 폼
const searchForm = reactive({
  searchName: '',
  centerRegion: '',
  centerId: undefined as number | undefined,
  sortBy: '',
  dgnsStat: '',
  dateFrom: '',
  dateTo: ''
})

// 마스터 데이터
const townList = ref<TownVO[]>([])
const centerList = ref<CenterVO[]>([])

// 목록 데이터
const scheduleList = ref<ScheduleListVO[]>([])

// 상세 데이터
const scheduleDetail = ref<ScheduleDetailVO | null>(null)

// 다이얼로그 상태
const showDetailDialog = ref(false)
const showAlertDialog = ref(false)
const alertMessage = ref('')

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
  // 기본 날짜 설정 (오늘부터 1개월)
  const today = new Date()
  const nextMonth = new Date(today)
  nextMonth.setMonth(nextMonth.getMonth() + 1)
  searchForm.dateFrom = formatDateForInput(today)
  searchForm.dateTo = formatDateForInput(nextMonth)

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
    loadScheduleList()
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

const loadScheduleList = async () => {
  try {
    const res = await scheduleApi.getScheduleList({
      searchName: searchForm.searchName || undefined,
      centerRegion: searchForm.centerRegion || undefined,
      centerId: searchForm.centerId ? String(searchForm.centerId) : undefined,
      dgnsStat: searchForm.dgnsStat || undefined,
      dateFrom: searchForm.dateFrom || undefined,
      dateTo: searchForm.dateTo || undefined
    })
    if (res.data.success) {
      scheduleList.value = res.data.dgnsList || []
    }
  } catch {
    alertMessage.value = '진료 목록을 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

const handleSearch = () => {
  loadScheduleList()
}

const resetSearch = () => {
  searchForm.searchName = ''
  searchForm.centerRegion = ''
  searchForm.centerId = undefined
  searchForm.sortBy = ''
  searchForm.dgnsStat = ''

  const today = new Date()
  const nextMonth = new Date(today)
  nextMonth.setMonth(nextMonth.getMonth() + 1)
  searchForm.dateFrom = formatDateForInput(today)
  searchForm.dateTo = formatDateForInput(nextMonth)

  // Datepicker 값 업데이트
  if (dateFromPicker) {
    dateFromPicker.setDate(today)
  }
  if (dateToPicker) {
    dateToPicker.setDate(nextMonth)
  }

  loadScheduleList()
}

// 상세 조회
const openDetailDialog = async (dgnsId: number) => {
  try {
    const res = await scheduleApi.getScheduleDetail(dgnsId)
    if (res.data.success) {
      scheduleDetail.value = res.data.dgnsDtl
      showDetailDialog.value = true
    }
  } catch {
    alertMessage.value = '상세 정보를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 처방전 보기
const viewPrescription = async (pspnId: number) => {
  if (!pspnId) return
  try {
    const res = await scheduleApi.getPrescriptionImage(pspnId)
    const blob = new Blob([res.data], { type: res.headers['content-type'] || 'image/png' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  } catch {
    alertMessage.value = '처방전을 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 서류 보기
const viewDocument = async (docId: number) => {
  try {
    const res = await scheduleApi.getDocumentImage(docId)
    const blob = new Blob([res.data], { type: res.headers['content-type'] || 'image/png' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  } catch {
    alertMessage.value = '서류를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 진료상태 코드: 0=접수전, 3=예약 확정, 5=진료중, 7=진료완료, 9=예약 취소
const DGNS_STAT_MAP: Record<string, string> = {
  '0': '접수전',
  '3': '예약 확정',
  '5': '진료중',
  '7': '진료완료',
  '9': '예약 취소'
}

const getStatusName = (stat: string | undefined): string => {
  if (!stat) return '-'
  return DGNS_STAT_MAP[stat] || stat
}

const getStatusClass = (stat: string | undefined): string => {
  const s = stat?.replace(/\s/g, '')
  switch (s) {
    case '0': case '접수전': return 'tag-white'
    case '3': case '예약확정': return 'tag-red'
    case '5': case '진료중': return 'tag-green'
    case '7': case '진료완료': return 'tag-blue'
    case '9': case '예약취소': return 'tag-gray'
    default: return 'tag-white'
  }
}

const getStatusTextClass = (stat: string | undefined): string => {
  const s = stat?.replace(/\s/g, '')
  switch (s) {
    case '0': case '접수전': return 'text-gray'
    case '3': case '예약확정': return 'text-red'
    case '5': case '진료중': return 'text-green'
    case '7': case '진료완료': return 'text-blue'
    case '9': case '예약취소': return 'text-gray'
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

const formatScheduleDate = (dateStr: string | undefined): string => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}년\n${month}월 ${day}일`
}

const formatBirthYear = (birthStr: string | undefined): string => {
  if (!birthStr) return '-'
  return birthStr.substring(0, 4)
}

const formatDateTime = (dateStr: string | undefined): string => {
  if (!dateStr) return '-'
  return dateStr.replace('T', ' ').substring(0, 16)
}

const formatTime = (dateStr: string | null | undefined): string => {
  if (!dateStr) return ''
  const time = dateStr.split('T')[1] || dateStr.split(' ')[1]
  return time ? time.substring(0, 5) : ''
}

const formatDateOnly = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '-'
  return dateStr.split('T')[0] || dateStr.split(' ')[0] || '-'
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ko-KR').format(amount)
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

.empty-data-set {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  color: var(--color-text-gray);
}
</style>
