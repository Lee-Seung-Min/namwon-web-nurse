<template>
  <div class="dashboard-set">
    <!-- 요약 섹션 -->
    <div class="summary-set">
      <div class="title">
        <span>경로당</span>
        <div class="select-set">
          <select v-model="selectedCenterId">
            <option :value="undefined">전체</option>
            <option v-for="center in centerList" :key="center.id" :value="center.id">
              {{ center.name }}
            </option>
          </select>
        </div>
      </div>
      <div class="box-set">
        <div
          v-for="(item, index) in summaryItems"
          :key="index"
          class="box"
          :class="{ active: activeMenu === index + 1 }"
          @click="activeMenu = index + 1"
        >
          <span :class="item.class">{{ item.label }}</span>
          <h4>{{ item.count }}</h4>
        </div>
      </div>
    </div>

    <!-- 섹션 1: 오늘 진료 -->
    <section :class="{ active: activeMenu === 1 }">
      <div class="tab-set">
        <div class="tab-header">
          <h6>{{ currentMonth }}월</h6>
          <div class="tab-button-set">
            <i
              class="ico-tab-list"
              :class="{ active: activeTab === 1 }"
              @click="activeTab = 1"
            ></i>
            <i
              class="ico-tab-thumb"
              :class="{ active: activeTab === 2 }"
              @click="switchToCalendar"
            ></i>
          </div>
        </div>

        <!-- 리스트 뷰 -->
        <section :class="{ active: activeTab === 1 }">
          <div class="list-box-set">
            <span class="text-bold">오늘({{ todayDgnsList.length }}명)</span>
            <div class="grid-set">
              <div class="grid">
                <table>
                  <thead>
                    <tr>
                      <th>진료시간</th>
                      <th>이름</th>
                      <th>경로당</th>
                      <th>병원</th>
                      <th>진료과</th>
                      <th>담당의사</th>
                      <th>상세</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in todayDgnsList" :key="item.dgnsId">
                      <td>{{ formatTime(item.dgnsRsvDttm) }}</td>
                      <td>{{ item.mbrName }}</td>
                      <td>{{ item.centerName }}</td>
                      <td>{{ item.shpName }}</td>
                      <td>{{ item.deptName || '-' }}</td>
                      <td>{{ item.dtrName }}</td>
                      <td>
                        <div class="button-set">
                          <button class="btn-sm btn-white" @click="viewDgnsDetail(item.dgnsId)">보기</button>
                        </div>
                      </td>
                    </tr>
                    <tr v-if="todayDgnsList.length === 0">
                      <td colspan="7" class="text-center">오늘 진료 일정이 없습니다</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <!-- 캘린더 뷰 -->
        <section :class="{ active: activeTab === 2 }">
          <div class="thumb-box-set">
            <div ref="calendarEl" class="calendar"></div>
          </div>
        </section>
      </div>
    </section>

    <!-- 섹션 2: 고위험군 -->
    <section :class="{ active: activeMenu === 2 }">
      <div class="dashboard-header-set">
        <span>조회 기간 : {{ dateRange.from }} - {{ dateRange.to }}</span>
      </div>
      <div class="danger-user-set">
        <span class="text-bold">고위험군 이상치 목록</span>
        <div class="grid-set">
          <div class="grid">
            <table>
              <thead>
                <tr>
                  <th>측정일</th>
                  <th>위치</th>
                  <th>경로당</th>
                  <th>이름</th>
                  <th>측정항목</th>
                  <th>현재 수치</th>
                  <th>측정 상태</th>
                  <th>생체데이터</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in highRiskList" :key="index">
                  <td>{{ formatDateTime(item.chkDttm) }}</td>
                  <td>{{ item.centerLocation }}</td>
                  <td>{{ item.centerName }}</td>
                  <td>{{ item.patientName }}</td>
                  <td>{{ item.measuredItems }}</td>
                  <td>{{ item.measuredData }}</td>
                  <td>{{ item.status }}</td>
                  <td>
                    <div class="button-set">
                      <button class="btn-sm btn-white" @click="openHealthDialog(item)">보기</button>
                    </div>
                  </td>
                </tr>
                <tr v-if="highRiskList.length === 0">
                  <td colspan="8" class="text-center">고위험군 데이터가 없습니다</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- 섹션 3: 미결제 진료 -->
    <section :class="{ active: activeMenu === 3 }">
      <div class="dashboard-header-set"></div>
      <div class="no-payment-set">
        <span class="text-bold">미결제 진료</span>
        <div class="payment-box-set">
          <div
            v-for="item in unpaidDgnsList"
            :key="item.dgnsid"
            class="payment-box"
          >
            <span class="text-xl text-bold">{{ item.centername }} · {{ item.mbrname }}</span>
            <div class="info">
              <span class="text-gray text-sm">{{ item.shpname }}</span>
              <span class="text-gray text-sm">{{ formatDateTime(item.dgnsrsvdttm) }} 진료</span>
            </div>
            <div class="button-set">
              <button class="btn-lg" @click="openPaymentDialog(item)">바로 결제</button>
            </div>
          </div>
          <div v-if="unpaidDgnsList.length === 0" class="empty-message">
            미결제 진료가 없습니다
          </div>
        </div>
      </div>
    </section>

    <!-- 섹션 4: 미수령 처방약 -->
    <section :class="{ active: activeMenu === 4 }">
      <div class="dashboard-header-set"></div>
      <div class="no-payment-set">
        <span class="text-bold">미수령 처방약</span>
        <div class="payment-box-set">
          <div
            v-for="item in unreceivedDrcpList"
            :key="item.drcpid"
            class="payment-box"
          >
            <span class="text-xl text-bold">{{ item.centername }} · {{ item.mbrname }}</span>
            <div class="info">
              <span class="text-gray text-sm">{{ item.dgnsshpname }} · {{ item.deptname }}</span>
              <span class="text-gray text-sm">{{ item.drcpshpname }}</span>
              <span class="text-gray text-sm">조제 완료 {{ formatDateTime(item.drcpfindttm) }}</span>
            </div>
          </div>
          <div v-if="unreceivedDrcpList.length === 0" class="empty-message">
            미수령 처방약이 없습니다
          </div>
        </div>
      </div>
    </section>
  </div>

  <Teleport to="body">
  <!-- 날짜 상세 다이얼로그 -->
  <div class="dialog-set no-pd bg-dark" :class="{ on: showDetailDialog }">
    <div class="dialog-bg" @click="showDetailDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>{{ selectedDate }}</h6>
        <button @click="showDetailDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="dashboard-detail-set">
          <div class="grid-set tr-no-border">
            <div class="grid">
              <table class="no-header">
                <tbody>
                  <tr v-for="item in selectedDateDgnsList" :key="item.dgnsId">
                    <td>{{ formatTime(item.dgnsRsvDttm) }}<br/>{{ item.shpName }}</td>
                    <td>{{ item.mbrName }}<br/>{{ item.deptName || '-' }}</td>
                    <td>{{ item.centerName }}<br/>{{ item.dtrName }}</td>
                    <td>
                      <div class="button-set">
                        <button class="btn-sm btn-white" @click="viewDgnsDetail(item.dgnsId)">상세보기</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 생체 데이터 다이얼로그 -->
  <div class="dialog-set lg no-pd bg-dark" :class="{ on: showHealthDialog }">
    <div class="dialog-bg" @click="showHealthDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>생체 데이터 정보</h6>
        <button @click="showHealthDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="user-health-set">
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">측정일</div>
                  <div class="grid-body">{{ healthData.measureDate || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">혈압</div>
                  <div class="grid-body">{{ healthData.bloodPressure || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">혈당</div>
                  <div class="grid-body">{{ healthData.bloodSugar || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">체중</div>
                  <div class="grid-body">{{ healthData.weight || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">BMI</div>
                  <div class="grid-body">{{ healthData.bmi || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">산소포화도</div>
                  <div class="grid-body">{{ healthData.oxygenSaturation || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">체온</div>
                  <div class="grid-body">{{ healthData.temperature || '-' }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="chart-set">
            <div class="chart-header-set">
              <div class="button-set">
                <button
                  v-for="(chart, index) in chartTypes"
                  :key="index"
                  :class="{ active: activeChartType === index }"
                  @click="activeChartType = index"
                >{{ chart }}</button>
              </div>
              <span class="text-gray">최근 3개월</span>
            </div>
            <canvas ref="chartEl" class="chart"></canvas>
          </div>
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
                  <div class="grid-body">{{ selectedPayment?.centername || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">이름</div>
                  <div class="grid-body">{{ selectedPayment?.mbrname || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">진료 병원</div>
                  <div class="grid-body">{{ selectedPayment?.shpname || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">진료 일시</div>
                  <div class="grid-body">{{ formatDateTime(selectedPayment?.dgnsrsvdttm) }}</div>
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
              {{ selectedPayment?.payamt ? formatCurrency(selectedPayment.payamt) : '' }} 결제하기
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 약 수령 다이얼로그 -->
  <div class="dialog-set no-pd bg-dark" :class="{ on: showCollectDialog }">
    <div class="dialog-bg" @click="showCollectDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>약 수령 처리</h6>
        <button @click="showCollectDialog = false"></button>
      </div>
      <div class="dialog-body">
        <div class="user-collect-set">
          <div class="div-grid-group-set">
            <div class="div-grid-set">
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">대리 수령<br/>환자</div>
                  <div class="grid-body">{{ selectedCollect?.mbrname }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">생년월일</div>
                  <div class="grid-body">{{ selectedCollect?.mbrbrth }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">경로당명</div>
                  <div class="grid-body">{{ selectedCollect?.centername }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="collect-set">
            <div class="input-set" :class="{ invalid: collectPinError }">
              <label>대리수령 PIN 번호를 입력해주세요</label>
              <input v-model="collectPin" type="text" />
              <span class="message">{{ collectPinError }}</span>
            </div>
          </div>
          <div class="button-set">
            <button class="btn-lg" @click="processCollect">수령 처리</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 진료 상세 다이얼로그 -->
  <div class="dialog-set md-lg no-pd bg-dark" :class="{ on: showDgnsDetailDialog }">
    <div class="dialog-bg" @click="showDgnsDetailDialog = false"></div>
    <div class="dialog">
      <div class="dialog-head border">
        <h6>진료 상세 정보</h6>
        <button @click="showDgnsDetailDialog = false"></button>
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
                  <div class="grid-head">진료 일시</div>
                  <div class="grid-body">
                    {{ selectedDgnsDetail?.dgnsRsvDttm ? formatDateTime(selectedDgnsDetail.dgnsRsvDttm) : '-' }}
                    <template v-if="selectedDgnsDetail?.dgnsDttm">
                      ~ {{ formatTime(selectedDgnsDetail?.dgnsEndDttm) }}
                    </template>
                  </div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">진료 상태</div>
                  <div class="grid-body">
                    <span :class="getStatusTextClass(selectedDgnsDetail?.dgnsStat)">
                      {{ selectedDgnsDetail?.dgnsStat || '-' }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">병원명</div>
                  <div class="grid-body">{{ selectedDgnsDetail?.dngsShpName || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">진료과</div>
                  <div class="grid-body">{{ selectedDgnsDetail?.dgnsdeptName || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">담당의사</div>
                  <div class="grid-body">{{ selectedDgnsDetail?.dgnsDtrName || '-' }}</div>
                </div>
                <div class="grid-data">
                  <div class="grid-head">진료비</div>
                  <div class="grid-body">{{ selectedDgnsDetail?.mpayPayAmt ? formatCurrency(Number(selectedDgnsDetail.mpayPayAmt)) : '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">접수 메모</div>
                  <div class="grid-body">{{ selectedDgnsDetail?.dgnsDeptmemo || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">복약 정보</div>
                  <div class="grid-body">{{ selectedDgnsDetail?.mdtlTakeMedicine || '-' }}</div>
                </div>
              </div>
              <div class="grid-row">
                <div class="grid-data">
                  <div class="grid-head">진료 조력자</div>
                  <div class="grid-body">
                    <template v-if="selectedDgnsDetail?.nurseName">
                      {{ selectedDgnsDetail.nurseName }}({{ selectedDgnsDetail.nurseTel || '' }})
                    </template>
                    <template v-else>-</template>
                  </div>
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
                  <div class="grid-body">{{ selectedDgnsDetail?.dgnsMemo || '-' }}</div>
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
              <template v-if="selectedDgnsDetail?.pspnList && selectedDgnsDetail.pspnList.length > 0">
                <div v-for="pspn in selectedDgnsDetail.pspnList" :key="pspn.pspnId" class="grid-row">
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
              <template v-if="selectedDgnsDetail?.docsVOList && selectedDgnsDetail.docsVOList.length > 0">
                <div v-for="doc in selectedDgnsDetail.docsVOList" :key="doc.docsId" class="grid-row">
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
import { Calendar } from '@fullcalendar/core'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Chart, registerables } from 'chart.js'
import { useDashboardApi } from '~/api/services/dashboard'
import { useScheduleApi } from '~/api/services/schedule'
import type { NurseDgnsListVO, UnpaidDgnsVO, UnreceivedDrcpVO, HighRiskMbrVO } from '~/api/services/dashboard'
import type { ScheduleDetailVO } from '~/api/types/schedule'
import type { MemberVitalInfo, CenterVO, BloodPressureVO, SugarLevelVO, OxygenVO, WeightVO, TemperatureVO } from '~/api/types'
import { useNurseApi } from '~/api/services/nurse'

Chart.register(...registerables)

definePageMeta({
  layout: 'default'
})

const dashboardApi = useDashboardApi()
const scheduleApi = useScheduleApi()
const nurseApi = useNurseApi()

// 상태
const activeMenu = ref(1)
const activeTab = ref(1)
const selectedCenterId = ref<number | undefined>(undefined)
const currentMonth = ref(new Date().getMonth() + 1)

// 원본 데이터
const allDgnsList = ref<NurseDgnsListVO[]>([])
const allUnpaidDgnsList = ref<UnpaidDgnsVO[]>([])
const allUnreceivedDrcpList = ref<UnreceivedDrcpVO[]>([])
const allHighRiskList = ref<HighRiskMbrVO[]>([])
const centerList = ref<CenterVO[]>([])

// 선택된 경로당 이름
const selectedCenterName = computed(() => {
  if (!selectedCenterId.value) return undefined
  return centerList.value.find(c => c.id === selectedCenterId.value)?.name
})

// 경로당 필터링된 데이터
const dgnsList = computed(() => {
  if (!selectedCenterName.value) return allDgnsList.value
  return allDgnsList.value.filter(item => item.centerName === selectedCenterName.value)
})

const unpaidDgnsList = computed(() => {
  if (!selectedCenterId.value) return allUnpaidDgnsList.value
  return allUnpaidDgnsList.value.filter(item => item.centerid === selectedCenterId.value)
})

const unreceivedDrcpList = computed(() => {
  if (!selectedCenterId.value) return allUnreceivedDrcpList.value
  return allUnreceivedDrcpList.value.filter(item => item.centerid === selectedCenterId.value)
})

const highRiskList = computed(() => {
  if (!selectedCenterName.value) return allHighRiskList.value
  return allHighRiskList.value.filter(item => item.centerName === selectedCenterName.value)
})

// 요약 아이템
const summaryItems = computed(() => [
  { label: '오늘 진료', class: 'today', count: todayDgnsList.value.length },
  { label: '고위험군', class: 'danger', count: highRiskList.value.length },
  { label: '미결제 진료', class: 'payment', count: unpaidDgnsList.value.length },
  { label: '미수령 처방약', class: 'drug', count: unreceivedDrcpList.value.length }
])

// 오늘 진료 목록
const todayDgnsList = computed(() => {
  const today = new Date().toISOString().split('T')[0] || ''
  return dgnsList.value.filter(item => item.dgnsRsvDttm.startsWith(today))
})

// 날짜 범위
const dateRange = computed(() => {
  const today = new Date()
  const from = new Date(today)
  from.setMonth(from.getMonth() - 1)
  return {
    from: formatDate(from),
    to: formatDate(today)
  }
})

// 다이얼로그 상태
const showDetailDialog = ref(false)
const showDgnsDetailDialog = ref(false)
const showHealthDialog = ref(false)
const showPaymentDialog = ref(false)
const showCollectDialog = ref(false)
const showAlertDialog = ref(false)
const alertMessage = ref('')

// 다이얼로그 데이터
const selectedDate = ref('')
const selectedDateDgnsList = ref<NurseDgnsListVO[]>([])
const selectedDgnsDetail = ref<ScheduleDetailVO | null>(null)
const dgnsDetailTab = ref(1)
const dgnsVitalInfo = ref<MemberVitalInfo | null>(null)
const dgnsChartTypes = ['혈압', '혈당', '산소포화도', 'BMI', '몸무게', '체온']
const dgnsActiveChartType = ref(0)
const selectedPayment = ref<UnpaidDgnsVO | null>(null)
const selectedCollect = ref<UnreceivedDrcpVO | null>(null)
const selectedCard = ref('')
const collectPin = ref('')
const collectPinError = ref('')

// 생체 데이터
const healthData = reactive({
  measureDate: '',
  bloodPressure: '',
  bloodSugar: '',
  weight: '',
  bmi: '',
  oxygenSaturation: '',
  temperature: ''
})
const chartTypes = ['혈압', '혈당', '산소포화도', 'BMI', '몸무게', '체온']
const activeChartType = ref(0)

// DOM 참조
const calendarEl = ref<HTMLElement | null>(null)
const chartEl = ref<HTMLCanvasElement | null>(null)
const dgnsChartEl = ref<HTMLCanvasElement | null>(null)
let calendar: Calendar | null = null
let chartInstance: Chart | null = null
let dgnsChartInstance: Chart | null = null

// 데이터 로드
onMounted(async () => {
  await Promise.all([
    loadCenterList(),
    loadDashboardData()
  ])
})

// 경로당 목록 조회
const loadCenterList = async () => {
  try {
    const res = await nurseApi.getCenterList()
    if (res.data.success) {
      centerList.value = res.data.centerList || []
    }
  } catch {
    console.error('경로당 목록 조회 실패')
  }
}

const loadDashboardData = async () => {
  const today = new Date()
  const dateFrom = new Date(today)
  dateFrom.setMonth(dateFrom.getMonth() - 1)

  try {
    const [dgnsRes, unpaidRes, unreceivedRes, highRiskRes] = await Promise.all([
      dashboardApi.getDgnsList({
        dateFrom: formatDate(dateFrom),
        dateTo: formatDate(today)
      }),
      dashboardApi.getUnpaidDgnsList(),
      dashboardApi.getUnreceivedDrcpList(),
      dashboardApi.getHighRiskMbrList({
        dateFrom: formatDate(dateFrom),
        dateTo: formatDate(today)
      })
    ])

    if (dgnsRes.data.success) {
      allDgnsList.value = dgnsRes.data.dgnsList || []
    }
    if (unpaidRes.data.success) {
      allUnpaidDgnsList.value = unpaidRes.data.unpaidDgnsList || []
    }
    if (unreceivedRes.data.success) {
      allUnreceivedDrcpList.value = unreceivedRes.data.unreceivedDgnsList || []
    }
    if (highRiskRes.data.success) {
      allHighRiskList.value = highRiskRes.data.highRiskMbrList || []
    }
  } catch {
    alertMessage.value = '데이터를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 캘린더 초기화
const switchToCalendar = () => {
  activeTab.value = 2
  nextTick(() => {
    initCalendar()
  })
}

const initCalendar = () => {
  if (!calendarEl.value || calendar) return

  calendar = new Calendar(calendarEl.value, {
    plugins: [dayGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    height: '100%',
    locale: 'ko',
    dayHeaderFormat: { weekday: 'short' },
    dayMaxEvents: 2,
    moreLinkText: (num) => `+${num}건`,
    eventTimeFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    },
    dateClick: (info) => {
      handleDateClick(info.dateStr)
    },
    eventClick: (info) => {
      const dateStr = info.event.startStr.substring(0, 10)
      handleDateClick(dateStr)
    },
    events: dgnsList.value.map(item => ({
      title: `(${item.centerName})${item.mbrName}`,
      start: item.dgnsRsvDttm,
      extendedProps: { dgnsId: item.dgnsId }
    }))
  })

  calendar.render()
}

const updateCalendarEvents = () => {
  if (!calendar) return
  calendar.removeAllEvents()
  dgnsList.value.forEach(item => {
    calendar!.addEvent({
      title: `(${item.centerName})${item.mbrName}`,
      start: item.dgnsRsvDttm,
      extendedProps: { dgnsId: item.dgnsId }
    })
  })
}

const handleDateClick = (dateStr: string) => {
  const filtered = dgnsList.value.filter(item =>
    item.dgnsRsvDttm.startsWith(dateStr)
  )
  if (filtered.length === 0) return
  selectedDate.value = dateStr
  selectedDateDgnsList.value = filtered
  showDetailDialog.value = true
}

// 선택한 고위험군 회원 ID
const selectedHighRiskMbrId = ref<number | null>(null)

// 생체 데이터 다이얼로그
const openHealthDialog = async (item: HighRiskMbrVO) => {
  selectedHighRiskMbrId.value = item.mbrId
  showHealthDialog.value = true

  try {
    const res = await nurseApi.getMemberVitalInfo(item.mbrId)
    if ((res.data.success || res.data.code === 0) && res.data.resultVO) {
      const vitalInfo = res.data.resultVO
      healthData.measureDate = vitalInfo.mbpChkDttm || vitalInfo.slvlChkDttm || vitalInfo.oxyChkDttm || '-'
      healthData.bloodPressure = vitalInfo.mbpSbp && vitalInfo.mbrDbp
        ? `${vitalInfo.mbpSbp}/${vitalInfo.mbrDbp} mmHg (${vitalInfo.mbpStat || '-'})`
        : '-'
      healthData.bloodSugar = vitalInfo.slvlData
        ? `${vitalInfo.slvlData} mg/dL (${vitalInfo.slvlMealBoa || ''} ${vitalInfo.slvlStat || '-'})`
        : '-'
      healthData.weight = vitalInfo.wgtData ? `${vitalInfo.wgtData} kg` : '-'
      healthData.bmi = vitalInfo.wgtBmi ? `${vitalInfo.wgtBmi} kg/m² (상태: ${vitalInfo.wgtStat || '-'})` : '-'
      healthData.oxygenSaturation = vitalInfo.oxyData ? `${vitalInfo.oxyData} %` : '-'
      healthData.temperature = vitalInfo.tmprData ? `${vitalInfo.tmprData} °C` : '-'
    }
  } catch {
    console.error('생체 데이터 로드 실패')
  }

  nextTick(() => {
    loadChartData()
  })
}

// 3개월 전 날짜를 YY-MM-DD 형태로 반환
const getThreeMonthRange = () => {
  const today = new Date()
  const threeMonthsAgo = new Date(today)
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
  const fmt = (d: Date) => {
    const yy = String(d.getFullYear()).slice(2)
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yy}-${mm}-${dd}`
  }
  return { strtDt: fmt(threeMonthsAgo), endDt: fmt(today) }
}

const loadChartData = async () => {
  if (!selectedHighRiskMbrId.value) return

  const mbrId = selectedHighRiskMbrId.value
  const { strtDt, endDt } = getThreeMonthRange()

  try {
    let labels: string[] = []
    const datasets: { label: string; data: number[]; borderColor: string; backgroundColor: string }[] = []

    switch (activeChartType.value) {
      case 0: { // 혈압
        const res = await nurseApi.getBpList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : []
        labels = list.map(item => item.mbpChkDt || formatDateOnly(item.mbpChkDttm))
        datasets.push(
          { label: '수축기', data: list.map(item => item.mbpSbp), borderColor: '#3B82F6', backgroundColor: '#3B82F6' },
          { label: '이완기', data: list.map(item => item.mbrDbp), borderColor: '#F97316', backgroundColor: '#F97316' }
        )
        break
      }
      case 1: { // 혈당
        const res = await nurseApi.getBsList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : []
        labels = list.map(item => item.slvlChkDt || formatDateOnly(item.slvlChkDttm))
        datasets.push({ label: '혈당', data: list.map(item => item.slvlData), borderColor: '#3B82F6', backgroundColor: '#3B82F6' })
        break
      }
      case 2: { // 산소포화도
        const res = await nurseApi.getOxygenList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : []
        labels = list.map(item => item.oxyChkDt || formatDateOnly(item.oxyChkDttm))
        datasets.push({ label: '산소포화도', data: list.map(item => item.oxyData), borderColor: '#3B82F6', backgroundColor: '#3B82F6' })
        break
      }
      case 3: { // BMI
        const res = await nurseApi.getWgtList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : []
        labels = list.map(item => item.wgtChkDt || formatDateOnly(item.wgtChkDttm))
        datasets.push({ label: 'BMI', data: list.map(item => item.wgtBmi), borderColor: '#3B82F6', backgroundColor: '#3B82F6' })
        break
      }
      case 4: { // 몸무게
        const res = await nurseApi.getWgtList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : []
        labels = list.map(item => item.wgtChkDt || formatDateOnly(item.wgtChkDttm))
        datasets.push({ label: '몸무게', data: list.map(item => item.wgtData), borderColor: '#3B82F6', backgroundColor: '#3B82F6' })
        break
      }
      case 5: { // 체온
        const res = await nurseApi.getTemperatureList({ mbrId, strtDt, endDt })
        const list = Array.isArray(res.data) ? res.data : []
        labels = list.map(item => item.tmprChkDt || formatDateOnly(item.tmprChkDttm))
        datasets.push({ label: '체온', data: list.map(item => item.tmprData), borderColor: '#3B82F6', backgroundColor: '#3B82F6' })
        break
      }
    }

    renderChart(labels, datasets)
  } catch {
    console.error('차트 데이터 로드 실패')
    renderChart([], [])
  }
}

const renderChart = (
  labels: string[],
  datasets: { label: string; data: number[]; borderColor: string; backgroundColor: string }[]
) => {
  if (!chartEl.value) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  chartInstance = new Chart(chartEl.value, {
    type: 'line',
    data: {
      labels,
      datasets: datasets.map(ds => ({
        ...ds,
        borderWidth: 4,
        tension: 0.35,
        pointBackgroundColor: ds.borderColor,
        pointBorderColor: 'rgba(255,255,255,1)',
        pointBorderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        fill: false
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: datasets.length > 1 }
      },
      scales: {
        x: {
          grid: { display: false }
        },
        y: {
          grid: {
            display: true,
            color: 'rgba(0,0,0,0.15)'
          }
        }
      }
    }
  })
}

// 결제 다이얼로그
const openPaymentDialog = (item: UnpaidDgnsVO) => {
  selectedPayment.value = item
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

// 수령 다이얼로그
const openCollectDialog = (item: UnreceivedDrcpVO) => {
  selectedCollect.value = item
  collectPin.value = ''
  collectPinError.value = ''
  showCollectDialog.value = true
}

const processCollect = () => {
  if (!collectPin.value) {
    collectPinError.value = 'PIN 번호를 입력해주세요'
    return
  }
  // TODO: 수령 처리 API 호출
  showCollectDialog.value = false
  alertMessage.value = '수령 처리가 완료되었습니다'
  showAlertDialog.value = true
}

// 진료 상세
const viewDgnsDetail = async (dgnsId: string) => {
  try {
    dgnsDetailTab.value = 1
    dgnsVitalInfo.value = null

    const res = await dashboardApi.getDgnsDetail(Number(dgnsId))
    if (res.data.success) {
      selectedDgnsDetail.value = res.data.dgnsDtl
      showDgnsDetailDialog.value = true
    } else {
      alertMessage.value = '진료 정보를 불러오는데 실패했습니다'
      showAlertDialog.value = true
    }
  } catch {
    alertMessage.value = '진료 정보를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 진료 상세 - 생체 데이터 탭 전환
const switchToDgnsVitalTab = async () => {
  dgnsDetailTab.value = 2

  if (selectedDgnsDetail.value?.mbrId && !dgnsVitalInfo.value) {
    try {
      const res = await nurseApi.getMemberVitalInfo(selectedDgnsDetail.value.mbrId)
      if (res.data.success || res.data.code === 0 || res.data.resultVO) {
        dgnsVitalInfo.value = res.data.resultVO
      }
    } catch {
      console.error('생체 데이터 로드 실패')
    }
  }

  nextTick(() => {
    initDgnsChart()
  })
}

// 진료 상세 - 차트 타입 변경
const changeDgnsChartType = (index: number) => {
  dgnsActiveChartType.value = index
  initDgnsChart()
}

// 진료 상세 - 차트 초기화
const initDgnsChart = () => {
  if (!dgnsChartEl.value) return

  if (dgnsChartInstance) {
    dgnsChartInstance.destroy()
  }

  // 샘플 데이터
  const labels = ['2025-11-01', '2025-11-02', '2025-11-03', '2025-11-04', '2025-11-05', '2025-11-06', '2025-11-07']
  const values = [120, 118, 122, 126, 121, 119, 123]

  dgnsChartInstance = new Chart(dgnsChartEl.value, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: dgnsChartTypes[dgnsActiveChartType.value],
        data: values,
        borderColor: '#3B82F6',
        backgroundColor: '#3B82F6',
        borderWidth: 4,
        tension: 0.35,
        pointBackgroundColor: '#3B82F6',
        pointBorderColor: 'rgba(255,255,255,1)',
        pointBorderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        fill: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false }
        },
        y: {
          suggestedMin: 100,
          suggestedMax: 140,
          ticks: { stepSize: 10 },
          grid: {
            display: true,
            color: 'rgba(0,0,0,0.15)'
          }
        }
      }
    }
  })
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

// 유틸리티 함수
const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0] || ''
}

const formatTime = (datetime: string): string => {
  if (!datetime) return '-'
  const time = datetime.split(' ')[1] || datetime.split('T')[1]
  return time ? time.substring(0, 5) : '-'
}

const formatDateTime = (datetime: string | undefined): string => {
  if (!datetime) return '-'
  return datetime.replace('T', ' ').substring(0, 16)
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ko-KR').format(amount)
}

const formatDateOnly = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '-'
  return dateStr.split('T')[0] || dateStr.split(' ')[0] || '-'
}

const getStatusTextClass = (status: string | undefined): string => {
  switch (status?.replace(/\s/g, '')) {
    case '예약대기': return 'text-gray'
    case '예약확정': return 'text-red'
    case '진료': return 'text-green'
    case '결제': return 'text-blue'
    default: return ''
  }
}

// 차트 타입 변경 시 차트 다시 그리기
watch(activeChartType, () => {
  if (showHealthDialog.value) {
    loadChartData()
  }
})

// 센터 변경 시 캘린더 업데이트
watch(selectedCenterId, () => {
  if (calendar && activeTab.value === 2) {
    updateCalendarEvents()
  }
})

// 클린업
onUnmounted(() => {
  if (calendar) {
    calendar.destroy()
    calendar = null
  }
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
  if (dgnsChartInstance) {
    dgnsChartInstance.destroy()
    dgnsChartInstance = null
  }
})
</script>

<style scoped>
.list-box-set {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.danger-user-set {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.grid-set .grid table {
  width: 100%;
  border-collapse: collapse;
  table-layout: auto;
}

.grid-set .grid table th,
.grid-set .grid table td {
  padding: 12px 16px;
  text-align: center;
  font-size: 12px;
  border: none;
  border-bottom: 1px solid var(--color-border);
}

.grid-set .grid table th {
  background-color: var(--color-bg-gray);
  font-weight: 500;
  font-size: 14px;
}

.grid-set .grid table tr {
  border: 1px solid var(--color-border);
}

.grid-set.tr-no-border .grid table tr {
  border: none;
}

.grid-set .grid table.no-header thead {
  display: none;
}

.grid-set .grid table td {
  white-space: pre-line;
}

.grid-set .grid table td .button-set {
  justify-content: center;
}

.grid-set .grid table td .button-set button {
  padding: 9px 12px;
  font-size: var(--font-size-base);
  line-height: 14px;
  border-radius: 5px;
  cursor: pointer;
}

.grid-set .grid table td .button-set button.btn-white {
  border: 1px solid var(--color-border);
  background: var(--color-white);
  color: var(--color-font);
}

.text-center {
  text-align: center;
}

.empty-message {
  padding: 40px;
  text-align: center;
  color: var(--color-font-gray);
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
