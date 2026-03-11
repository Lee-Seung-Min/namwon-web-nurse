<template>
  <div class="reservation-set">
    <!-- Stepper -->
    <ul class="stepper">
      <li :class="{ current: currentStep === 1 }">
        <span class="text-sm">STEP 1</span>
        <span class="text-lg">어르신 선택</span>
      </li>
      <li :class="{ current: currentStep === 2 }">
        <span class="text-sm">STEP 2</span>
        <span class="text-lg">병원 선택</span>
      </li>
      <li :class="{ current: currentStep === 3 }">
        <span class="text-sm">STEP 3</span>
        <span class="text-lg">날짜/시간 선택</span>
      </li>
      <li :class="{ current: currentStep === 4 }">
        <span class="text-sm">STEP 4</span>
        <span class="text-lg">기타 정보</span>
      </li>
    </ul>

    <!-- Step 1: 어르신 선택 -->
    <section v-if="currentStep === 1">
      <div class="search-set">
        <div class="input-set w-1">
          <input v-model="seniorSearchText" type="text" placeholder="이름 검색" @keyup.enter="searchSeniors" />
        </div>
        <div class="button-set">
          <button class="btn-dark" @click="searchSeniors">검색</button>
        </div>
      </div>
      <div class="grid-set">
        <table class="data-table senior-table">
          <tbody>
            <tr v-for="senior in seniorList" :key="senior.mbrId">
              <td>{{ senior.centerRegionName }}</td>
              <td>{{ senior.centerName }}</td>
              <td>{{ senior.mbrName }}</td>
              <td>{{ formatBirthYear(senior.mdtlBrth) }}년생</td>
              <td>{{ senior.mdtlGndr === 'M' ? '남' : '여' }}</td>
              <td>{{ formatPhone(senior.mdtlTel) }}</td>
              <td>
                <div class="button-set">
                  <button
                    class="btn-white"
                    @click="selectSenior(senior)"
                  >
                    선택
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="seniorList.length === 0">
              <td colspan="7" class="text-center">검색 결과가 없습니다</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Step 2: 병원 선택 -->
    <section v-if="currentStep === 2">
      <div class="search-set">
        <div class="input-set w-1">
          <input v-model="hospitalSearchText" type="text" placeholder="병원/진료과 검색" @keyup.enter="searchHospitals" />
        </div>
        <div class="button-set">
          <button class="btn-dark" @click="searchHospitals">검색</button>
        </div>
      </div>
      <div class="hospital-set">
        <div class="title">
          <span class="w-1 text-bold">병원을 선택해주세요</span>
          <span class="text-sm">총 {{ hospitalList.length }}개 병원</span>
        </div>
        <div class="box-set">
          <div v-for="hospital in hospitalList" :key="hospital.shpId" class="box">
            <div class="box-title">
              <div class="name">
                <span class="text-xl text-bold">{{ hospital.shpName }}</span>
                <a v-if="hospital.shpTel" :href="'tel:' + hospital.shpTel"><i class="ico-phone"></i></a>
              </div>
              <span class="tag" :class="getHospitalStatusClass(hospital.shpStat)">
                {{ hospital.shpStatDesc || getHospitalStatusText(hospital.shpStat) }}
              </span>
            </div>
            <div class="info">
              <span class="text-sm text-gray">{{ hospital.shpAddr }}</span>
              <div v-if="hospital.deptNames && hospital.deptNames.length > 0" class="department text-sm text-blue" :class="{ column: hospital.showAllDepts }">
                <div ref="deptInnerRefs" class="department-inner">
                  <span v-for="name in hospital.deptNames" :key="name">{{ name }}</span>
                </div>
                <a href="#" class="on" @click.prevent="hospital.showAllDepts = !hospital.showAllDepts"></a>
              </div>
              <span class="text-sm text-gray">{{ hospital.shpTel }}</span>
            </div>
            <div class="button-set">
              <button class="btn-sm" @click="toggleHospitalDetail(hospital)">
                {{ expandedHospitalId === hospital.shpId ? '닫기' : '선택' }}
              </button>
            </div>
            <div class="detail" :class="{ on: expandedHospitalId === hospital.shpId }">
              <span class="text-bold">진료과를 선택해주세요</span>
              <div class="button-set">
                <button
                  v-for="dept in hospital.departments"
                  :key="dept.deptId"
                  :class="{ active: selectedDepartment === dept.deptId }"
                  @click="selectDepartment(dept.deptId, hospital)"
                >
                  {{ dept.deptName }}
                </button>
              </div>
              <template v-if="selectedDepartment">
                <div class="line"></div>
                <span class="text-bold">의사를 선택해주세요</span>
                <div class="button-set doctor">
                  <button
                    v-for="doctor in doctorList"
                    :key="doctor.dtrId"
                    :class="{ active: selectedDoctor?.dtrId === doctor.dtrId }"
                    @click="selectDoctor(doctor)"
                  >
                    {{ doctor.dtrName }}
                  </button>
                </div>
              </template>
            </div>
          </div>
          <div v-if="hospitalList.length === 0" class="empty-message">
            검색 결과가 없습니다
          </div>
        </div>
      </div>
    </section>

    <!-- Step 3: 날짜/시간 선택 -->
    <section v-if="currentStep === 3">
      <div class="select-datetime-set">
        <div class="select-date-set">
          <input
            ref="datePickerInput"
            type="text"
            readonly
          />
        </div>
        <div class="select-time-set">
          <span>오전</span>
          <div class="block-set">
            <div
              v-for="slot in morningSlots"
              :key="slot.time"
              class="block"
              :class="{
                disable: !slot.available,
                on: selectedTime === slot.time
              }"
              @click="selectTimeSlot(slot)"
            >
              {{ slot.time }}
            </div>
          </div>
          <span>오후</span>
          <div class="block-set">
            <div
              v-for="slot in afternoonSlots"
              :key="slot.time"
              class="block"
              :class="{
                disable: !slot.available,
                on: selectedTime === slot.time
              }"
              @click="selectTimeSlot(slot)"
            >
              {{ slot.time }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Step 4: 기타 정보 -->
    <section v-if="currentStep === 4">
      <div class="etc-set">
        <div class="select-set">
          <label>방문 간호사</label>
          <select v-model="reservationForm.nurseId">
            <option :value="undefined">미선택</option>
            <option v-for="nurse in nurseList" :key="nurse.nurseId" :value="nurse.nurseId">
              {{ nurse.nurseName }}
            </option>
          </select>
        </div>
        <div class="input-set textarea">
          <label>접수 메모</label>
          <textarea v-model="reservationForm.dgnsMemo" placeholder="접수 메모를 입력해주세요" maxlength="500"></textarea>
        </div>
        <div class="file-set">
          <div class="button-set">
            <button class="btn-white btn-sm" @click="triggerFileInput">파일 첨부</button>
          </div>
          <input ref="fileInput" type="file" multiple @change="handleFileChange" />
          <div v-for="(file, index) in attachedFiles" :key="index" class="file-name">
            <span>{{ file.name }}</span>
            <i class="ico-close" @click="removeFile(index)"></i>
          </div>
        </div>
        <div class="input-set textarea">
          <label>복약 정보</label>
          <textarea v-model="reservationForm.dgnsMediMemo" placeholder="복약 정보를 입력해주세요"></textarea>
        </div>
      </div>
    </section>
  </div>

  <!-- Control Set -->
  <div class="control-set">
    <div class="button-set w-100p flex-between">
      <button class="btn-white btn-lg btn-ico" @click="handlePrev">
        <i class="ico-prev"></i>
        <span>이전</span>
      </button>
      <h6>{{ selectionSummary }}</h6>
      <button
        v-if="currentStep < 4"
        class="btn-white btn-lg btn-ico"
        :disabled="!canProceed"
        @click="handleNext"
      >
        <span>다음</span>
        <i class="ico-next"></i>
      </button>
      <button
        v-else
        class="btn-lg"
        :disabled="!canComplete"
        @click="handleComplete"
      >
        <span>완료</span>
      </button>
    </div>
  </div>

  <Teleport to="body">
  <!-- 알림 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showAlertDialog }">
    <div class="dialog-bg" @click="showAlertDialog = false"></div>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <span class="message">{{ alertMessage }}</span>
          <div class="button-set">
            <button class="btn-lg" @click="handleAlertClose">확인</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useScheduleApi } from '~/api/services/schedule'
import { useNurseApi } from '~/api/services/nurse'
import { formatPhone } from '~/utils/phone'
import type { MemberListVO, HospitalVO, DoctorVO, DoctorTimeVO, NurseVO, ShopHolidayVO } from '~/api/types'

definePageMeta({
  layout: 'default'
})

const scheduleApi = useScheduleApi()
const nurseApi = useNurseApi()
const router = useRouter()

// 현재 스텝
const currentStep = ref(1)

// Step 1: 어르신 선택
const seniorSearchText = ref('')
const seniorList = ref<MemberListVO[]>([])
const selectedSenior = ref<MemberListVO | null>(null)

// Step 2: 병원 선택
const hospitalSearchText = ref('')
const hospitalList = ref<(HospitalVO & { showAllDepts?: boolean; deptNames?: string[] })[]>([])
const expandedHospitalId = ref<string | null>(null)
const selectedHospital = ref<HospitalVO | null>(null)
const selectedDepartment = ref<string | null>(null)
const doctorList = ref<DoctorVO[]>([])
const selectedDoctor = ref<DoctorVO | null>(null)

// Step 3: 날짜/시간 선택
const datePickerInput = ref<HTMLInputElement | null>(null)
const selectedDate = ref<Date | null>(null)
const selectedTime = ref<string | null>(null)
const holidayDates = ref<string[]>([])

interface TimeSlotDisplay {
  time: string
  available: boolean
}
const timeSlots = ref<TimeSlotDisplay[]>([])

// Step 4: 기타 정보
const nurseList = ref<NurseVO[]>([])
const fileInput = ref<HTMLInputElement | null>(null)
const attachedFiles = ref<File[]>([])
const reservationForm = reactive({
  nurseId: undefined as number | undefined,
  dgnsMemo: '',
  dgnsMediMemo: ''
})

// 다이얼로그 상태
const showAlertDialog = ref(false)
const alertMessage = ref('')
const alertCallback = ref<(() => void) | null>(null)

// 오전/오후 시간대 분리
const morningSlots = computed(() =>
  timeSlots.value.filter(slot => {
    const hour = parseInt(slot.time.split(':')[0] || '0')
    return hour < 12
  })
)

const afternoonSlots = computed(() =>
  timeSlots.value.filter(slot => {
    const hour = parseInt(slot.time.split(':')[0] || '0')
    return hour >= 12
  })
)

// 진행 가능 여부
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return selectedSenior.value !== null
    case 2:
      return selectedHospital.value !== null &&
             selectedDepartment.value !== null &&
             selectedDoctor.value !== null
    case 3:
      return selectedDate.value !== null && selectedTime.value !== null
    default:
      return false
  }
})

// 완료 가능 여부
const canComplete = computed(() => {
  return reservationForm.nurseId !== undefined
})

// 선택 요약
const selectionSummary = computed(() => {
  const parts: string[] = []

  if (selectedSenior.value) {
    parts.push(selectedSenior.value.mbrName)
  }
  if (selectedHospital.value) {
    parts.push(selectedHospital.value.shpName)
  }
  if (selectedDepartment.value && selectedHospital.value?.departments) {
    const dept = selectedHospital.value.departments.find(d => d.deptId === selectedDepartment.value)
    if (dept) parts.push(dept.deptName)
  }
  if (selectedDoctor.value) {
    parts.push(selectedDoctor.value.dtrName)
  }
  if (selectedDate.value && selectedTime.value) {
    parts.push(`${formatDateShort(selectedDate.value)} ${selectedTime.value}`)
  }

  return parts.length > 0 ? parts.join(' - ') + ' 선택' : ''
})

// 초기 데이터 로드
onMounted(async () => {
  await Promise.all([
    loadSeniors(),
    loadNurseList()
  ])
})

// Step 3 진입 시 날짜 선택기 초기화
watch(currentStep, async (step) => {
  if (step === 3) {
    await nextTick()
    await loadHolidays()
    initDatePicker()
  }
})

// 어르신 목록 로드
const loadSeniors = async () => {
  try {
    const res = await nurseApi.getMemberList({
      searchName: seniorSearchText.value || undefined
    })
    if (res.data.success) {
      seniorList.value = res.data.memberList || []
    }
  } catch {
    console.error('어르신 목록 로드 실패')
  }
}

const searchSeniors = () => {
  loadSeniors()
}

const selectSenior = async (senior: MemberListVO) => {
  selectedSenior.value = senior
  // 복약정보 자동 로드
  try {
    const res = await nurseApi.getMemberGeneralInfo(senior.mbrId)
    const info = res.data.resultVO || res.data.memberInfo
    if (info?.mdtlTakeMedicine) {
      reservationForm.dgnsMediMemo = info.mdtlTakeMedicine
    }
  } catch {
    // 복약정보 로드 실패 시 무시
  }
}

// 병원 목록 로드
const loadHospitals = async (onlyFav: boolean = true) => {
  try {
    const res = await scheduleApi.getHospitalList({
      searchWord: hospitalSearchText.value || undefined,
      onlyFav,
      mbrId: selectedSenior.value!.mbrId
    })
    const list = res.data || []
    hospitalList.value = list.map(h => ({
      ...h,
      showAllDepts: false,
      departments: [],
      deptNames: h.shpDept ? h.shpDept.split(',').map((s: string) => s.trim()).filter(Boolean) : []
    }))
  } catch {
    console.error('병원 목록 로드 실패')
  }
}

const searchHospitals = () => {
  // 검색 시에는 전체 병원에서 검색
  loadHospitals(false)
}

const getHospitalStatusClass = (status: string | undefined): string => {
  switch (status) {
    case '0': return 'tag-green'
    case '8': return 'tag-yellow'
    case '9': return 'tag-white'
    default: return ''
  }
}

const getHospitalStatusText = (status: string | undefined): string => {
  switch (status) {
    case '0': return '운영중'
    case '8': return '점심시간'
    case '9': return '운영종료'
    default: return ''
  }
}

const toggleHospitalDetail = async (hospital: HospitalVO & { showAllDepts?: boolean }) => {
  if (expandedHospitalId.value === hospital.shpId) {
    expandedHospitalId.value = null
    selectedHospital.value = null
    selectedDepartment.value = null
    selectedDoctor.value = null
    doctorList.value = []
  } else {
    expandedHospitalId.value = hospital.shpId
    selectedHospital.value = hospital
    selectedDepartment.value = null
    selectedDoctor.value = null
    doctorList.value = []

    // 진료과 목록 로드
    try {
      const res = await scheduleApi.getDepartmentList(Number(hospital.shpId))
      const allDepts = res.data?.resultVO || []
      // hdptSelYon이 "true"인 진료과만 표시
      hospital.departments = allDepts.filter(d => d.hdptSelYon === 'true')
    } catch {
      console.error('진료과 목록 로드 실패')
    }
  }
}

const selectDepartment = async (deptId: string, hospital: HospitalVO) => {
  if (selectedDepartment.value === deptId) {
    selectedDepartment.value = null
    selectedDoctor.value = null
    doctorList.value = []
    return
  }

  selectedDepartment.value = deptId
  selectedDoctor.value = null

  // 의사 목록 로드
  try {
    const res = await scheduleApi.getDoctorList(Number(hospital.shpId), Number(deptId))
    doctorList.value = res.data?.resultVO || []
  } catch {
    console.error('의사 목록 로드 실패')
  }
}

const selectDoctor = (doctor: DoctorVO) => {
  selectedDoctor.value = doctor
}

// 병원 휴일 로드
const loadHolidays = async () => {
  if (!selectedHospital.value) return

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  // 현재 달의 시작 ~ 3개월 후까지 휴일 조회
  const shdyFrom = formatDateForApi(new Date(year, month, 1))
  const shdyTo = formatDateForApi(new Date(year, month + 3, 0))

  try {
    const res = await scheduleApi.getShopHolidayList({
      shpId: Number(selectedHospital.value.shpId),
      shdyFrom,
      shdyTo
    })
    const holidays: ShopHolidayVO[] = res.data?.resultVO || []
    // 휴일 날짜 범위를 개별 날짜로 펼치기
    const dates: string[] = []
    for (const h of holidays) {
      const start = new Date(h.shdyFrom)
      const end = new Date(h.shdyTo)
      const current = new Date(start)
      while (current <= end) {
        dates.push(formatDateForApi(current))
        current.setDate(current.getDate() + 1)
      }
    }
    holidayDates.value = dates
  } catch {
    holidayDates.value = []
  }
}

// 날짜 선택기 초기화
const initDatePicker = async () => {
  if (typeof window !== 'undefined' && datePickerInput.value) {
    try {
      const { Datepicker } = await import('vanillajs-datepicker')
      await import('vanillajs-datepicker/locales/ko')

      // 휴일을 비활성 날짜로 변환
      const disabledDates = holidayDates.value.map(d => new Date(d))

      const picker = new Datepicker(datePickerInput.value, {
        autohide: false,
        language: 'ko',
        minDate: new Date(),
        datesDisabled: disabledDates
      })
      picker.show()

      datePickerInput.value.addEventListener('changeDate', (e: Event) => {
        const target = e.target as HTMLInputElement
        selectedDate.value = new Date(target.value)
        selectedTime.value = null
        loadTimeSlots()
      })
    } catch (err) {
      console.error('Datepicker 초기화 실패:', err)
    }
  }
}

// 요일 계산 (월:1 ~ 일:7)
const getDayOfWeek = (date: Date): string => {
  const jsDay = date.getDay() // 0(일) ~ 6(토)
  return jsDay === 0 ? '7' : String(jsDay)
}

// 시간대 목록 로드
const loadTimeSlots = async () => {
  if (!selectedDoctor.value || !selectedDate.value || !selectedHospital.value) return

  try {
    const res = await scheduleApi.getAvailableSlots({
      htmeHsptId: Number(selectedHospital.value.shpId),
      dtmeDtrId: Number(selectedDoctor.value.dtrId),
      htmeDay: getDayOfWeek(selectedDate.value),
      dtmeDay: formatDateForApi(selectedDate.value)
    })
    const doctorTimes: DoctorTimeVO[] = res.data?.resultVO || []
    timeSlots.value = parseDoctorTimeSlots(doctorTimes)
  } catch {
    timeSlots.value = []
  }
}

// DoctorTimeVO를 시간 슬롯으로 파싱
const parseDoctorTimeSlots = (doctorTimes: DoctorTimeVO[]): TimeSlotDisplay[] => {
  const slots: TimeSlotDisplay[] = []

  for (const dt of doctorTimes) {
    // htmeType: 0=진료, 7=휴일, 8=점심, 9=비진료, null=일반 진료시간
    if (dt.htmeType === '7') continue // 휴일이면 슬롯 생성 안함

    const available = !dt.htmeType || dt.htmeType === '0'
    const fromHour = parseInt(dt.htmeFrom?.split(':')[0] || '0')
    const fromMin = parseInt(dt.htmeFrom?.split(':')[1] || '0')
    const toHour = parseInt(dt.htmeTo?.split(':')[0] || '0')
    const toMin = parseInt(dt.htmeTo?.split(':')[1] || '0')

    // 30분 단위 슬롯 생성
    let h = fromHour
    let m = fromMin
    while (h < toHour || (h === toHour && m < toMin)) {
      const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
      slots.push({ time: timeStr, available })
      m += 30
      if (m >= 60) {
        h++
        m = 0
      }
    }
  }

  // 시간순 정렬
  slots.sort((a, b) => a.time.localeCompare(b.time))
  return slots
}

const selectTimeSlot = (slot: TimeSlotDisplay) => {
  if (!slot.available) return
  selectedTime.value = slot.time
}

// 간호사 목록 로드
const loadNurseList = async () => {
  try {
    const res = await nurseApi.getNurseList()
    nurseList.value = res.data || []
    // 로그인한 간호사를 기본값으로 설정
    if (nurseList.value.length > 0) {
      reservationForm.nurseId = nurseList.value[0]?.nurseId
    }
  } catch {
    console.error('간호사 목록 로드 실패')
  }
}

// 파일 첨부
const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files) {
    attachedFiles.value = [...attachedFiles.value, ...Array.from(target.files)]
    target.value = ''
  }
}

const removeFile = (index: number) => {
  attachedFiles.value.splice(index, 1)
}

// 네비게이션
const handlePrev = () => {
  if (currentStep.value === 1) {
    navigateTo('/schedule')
  } else {
    currentStep.value--
  }
}

const handleNext = async () => {
  if (currentStep.value === 1 && hospitalList.value.length === 0) {
    // 최초 진입시 즐겨찾기 병원 로드
    await loadHospitals(true)
  }
  currentStep.value++
}

const handleComplete = async () => {
  if (!selectedSenior.value || !selectedHospital.value || !selectedDoctor.value ||
      !selectedDate.value || !selectedTime.value || !selectedDepartment.value) {
    alertMessage.value = '필수 정보를 모두 선택해주세요'
    showAlertDialog.value = true
    return
  }

  try {
    const dgnsRsvDttm = `${formatDateForApi(selectedDate.value)} ${selectedTime.value}:00`

    const res = await scheduleApi.createReservation({
      dgnsMbrId: selectedSenior.value.mbrId,
      dgnsShpId: Number(selectedHospital.value.shpId),
      dgnsDtrId: Number(selectedDoctor.value.dtrId),
      dgnsDeptId: Number(selectedDepartment.value),
      dgnsRsvDttm,
      dgnsMemo: reservationForm.dgnsMemo,
      dgnsMediMemo: reservationForm.dgnsMediMemo,
      dgnsNurseId: reservationForm.nurseId,
      dgnsType: 'U',
      dgnsPatId: 0
    }, attachedFiles.value.length > 0 ? attachedFiles.value : undefined)

    if (res.status === 200) {
      alertMessage.value = '추가되었습니다'
      alertCallback.value = () => {
        router.push('/schedule')
      }
      showAlertDialog.value = true
    } else {
      alertMessage.value = res.data?.message || '예약에 실패했습니다'
      showAlertDialog.value = true
    }
  } catch {
    alertMessage.value = '예약에 실패했습니다'
    showAlertDialog.value = true
  }
}

const handleAlertClose = () => {
  showAlertDialog.value = false
  if (alertCallback.value) {
    alertCallback.value()
    alertCallback.value = null
  }
}

// 유틸리티 함수
const formatBirthYear = (birthStr: string | undefined): string => {
  if (!birthStr) return '-'
  return birthStr.substring(0, 4)
}

const formatDateForApi = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const formatDateShort = (date: Date): string => {
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}/${day}`
}
</script>

<style scoped>
.senior-table {
  width: 100%;
  border-collapse: collapse;
}

.senior-table tr {
  cursor: pointer;
}

.senior-table td {
  padding: 12px 8px;
  text-align: center;
  border-bottom: 1px solid var(--color-border);
}

.select-datetime-set {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.select-time-set {
  width: 100%;
}

.select-time-set > span {
  display: block;
  font-weight: 500;
  margin: 16px 0 8px;
}

.select-time-set > span:first-child {
  margin-top: 0;
}

.block-set {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.block {
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.block:hover:not(.disable) {
  background-color: var(--color-bg-gray);
}

.block.on {
  background-color: var(--color-point);
  color: white;
  border-color: var(--color-point);
}

.block.disable {
  background-color: var(--color-bg-gray);
  color: var(--color-font-gray);
  cursor: not-allowed;
}

.etc-set {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.file-set {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.file-set input[type="file"] {
  display: none;
}

.file-name {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  background-color: var(--color-bg-gray);
  border-radius: 4px;
  font-size: 14px;
}

.file-name .ico-close {
  cursor: pointer;
}

.empty-message {
  padding: 40px;
  text-align: center;
  color: var(--color-font-gray);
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

.hospital-set .detail {
  display: none;
  padding: 16px;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-bg-gray);
}

.hospital-set .detail.on {
  display: block;
}

.hospital-set .detail .line {
  border-top: 1px solid var(--color-border);
  margin: 16px 0;
}

.hospital-set .detail .button-set {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.hospital-set .detail button {
  padding: 8px 16px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background: white;
  cursor: pointer;
}

.hospital-set .detail button.active {
  background-color: var(--color-point);
  color: white;
  border-color: var(--color-point);
}
</style>
