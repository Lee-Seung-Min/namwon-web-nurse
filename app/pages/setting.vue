<template>
  <div class="setting-set">
    <div class="control-set" @click="navigateTo('/dashboard')">
      <i class="ico-prev"></i>
      <span class="text-sm text-bold">뒤로 가기</span>
    </div>
    <div class="setting">
      <!-- 사용자 정보 -->
      <div class="user-info-set">
        <div class="user-set">
          <div class="user">
            <span class="text-xl text-bold">{{ nurseInfo?.nurseName }}</span>
            <span class="text-sm text-gray">{{ nurseInfo?.nurseGndr === 'M' ? '남' : '여' }} · {{ formatDate(nurseInfo?.nurseBrth) }}</span>
            <div class="button-set">
              <span class="text-sm text-whitegray text-bold">비밀번호 변경</span>
              <button class="btn-xs btn-white" @click="navigateTo('/change-password')">변경하기</button>
            </div>
          </div>
          <div class="button-set">
            <button class="btn-sm btn-white" @click="handleLogout">로그아웃</button>
          </div>
        </div>
        <div class="div-grid-set">
          <div class="grid-row">
            <div class="grid-data">
              <div class="grid-head">연락처</div>
              <div class="grid-body">
                <div class="input-set sm">
                  <input ref="phoneInput" v-model="nursePhone" type="text" :readonly="!isEditingPhone" @input="isEditingPhone && (nursePhone = formatPhoneInput(nursePhone))" />
                  <div class="button-set">
                    <button v-if="!isEditingPhone" class="btn-sm btn-dark" @click="startEditPhone">수정</button>
                    <button v-else class="btn-sm btn-dark" @click="savePhone">저장</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="grid-row">
            <div class="grid-data">
              <div class="grid-head rowspan-2">주소</div>
              <div class="grid-body">
                <div class="input-set readonly sm">
                  <label>우편번호</label>
                  <input :value="nurseZipcode" type="text" readonly />
                  <div class="button-set">
                    <button class="btn-sm btn-dark" @click="searchAddress">수정</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="grid-row">
            <div class="grid-data">
              <div class="grid-body">{{ nurseAddr }}</div>
            </div>
          </div>
          <div class="grid-row">
            <div class="grid-data">
              <div class="grid-head">상세주소</div>
              <div class="grid-body">
                <div class="input-set sm">
                  <input v-model="nurseAddrDtl" type="text" class="addr-dtl-input" placeholder="상세주소를 입력해주세요" />
                  <div class="button-set">
                    <button class="btn-sm btn-dark" @click="saveAddress">저장</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 결제 카드 관리 -->
      <div class="box">
        <span class="text-bold with-button">
          <span>결제 카드 관리</span>
          <div class="button-set">
            <button class="btn-white" @click="showAddCardDialog = true">카드 추가</button>
          </div>
        </span>
        <div v-for="card in cardList" :key="card.cardId" class="card-info-set">
          <div class="info">
            <div class="type">
              <span>{{ card.cardName }}</span>
              <div class="sub-info">
                <span>{{ card.owner }}</span>
                <span v-if="card.isDefault" class="tag border tag-red">결제 카드</span>
              </div>
            </div>
            <span>{{ card.cardNumber }}</span>
          </div>
          <div class="action">
            <a v-if="!card.isDefault" href="#" @click.prevent="setDefaultCard(card.cardId)">결제 카드로 변경</a>
            <a href="#" @click.prevent="confirmDeleteCard(card.cardId)">삭제</a>
          </div>
        </div>
        <div v-if="cardList.length === 0" class="empty-message">
          등록된 카드가 없습니다
        </div>
      </div>
    </div>
  </div>

  <Teleport to="body">
  <!-- 카드 삭제 확인 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showDeleteDialog }">
    <div class="dialog-bg" @click="showDeleteDialog = false"></div>
    <div class="dialog">
      <div class="dialog-body no-pd">
        <div class="message-set">
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#9ca3af">
            <path d="M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 .2 40.1S486.3 480 472 480L40 480c-14.3 0-27.6-7.7-34.7-20.1s-7-27.8 .2-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24l0 112c0 13.3 10.7 24 24 24s24-10.7 24-24l0-112c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z" />
          </svg>
          <span class="message">이 카드를 삭제하시겠습니까?</span>
          <div class="button-set">
            <button class="btn-lg" @click="deleteCard">예</button>
            <button class="btn-lg btn-white" @click="showDeleteDialog = false">아니오</button>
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
import { formatPhoneInput } from '~/utils/phone'
import type { NurseVO, PaymentCardVO } from '~/api/types'

definePageMeta({
  layout: 'default'
})

const nurseApi = useNurseApi()

// 쿠키
const accessToken = useCookie('accessToken')
const refreshToken = useCookie('refreshToken')
const nurseInfoCookie = useCookie<{ nurseName?: string } | null>('nurseInfo')

// 사용자 정보
const nurseInfo = ref<NurseVO | null>(null)

const nursePhone = ref('')
const nurseZipcode = ref('')
const nurseAddr = ref('')
const nurseAddrDtl = ref('')
const isEditingPhone = ref(false)
const phoneInput = ref<HTMLInputElement | null>(null)

const { open: openPostcode } = useDaumPostcode()

// 카드 목록
const cardList = ref<PaymentCardVO[]>([])

// 다이얼로그 상태
const showAddCardDialog = ref(false)
const showDeleteDialog = ref(false)
const showAlertDialog = ref(false)
const alertMessage = ref('')
const cardToDelete = ref<number | null>(null)

// 초기 데이터 로드
onMounted(async () => {
  await loadNurseInfo()
})

const loadNurseInfo = async () => {
  try {
    const res = await nurseApi.getNurseInfo()
    if (res.data) {
      nurseInfo.value = res.data
      nursePhone.value = formatPhoneInput(res.data.nurseTel || '')
      nurseAddr.value = res.data.nurseAddr || ''
      nurseAddrDtl.value = res.data.nurseAddrDtl || ''
    }
  } catch {
    alertMessage.value = '정보를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
}

// 로그아웃
const handleLogout = () => {
  accessToken.value = null
  refreshToken.value = null
  nurseInfoCookie.value = null
  navigateTo('/login')
}

// 연락처 수정 시작
const startEditPhone = () => {
  isEditingPhone.value = true
  nextTick(() => {
    phoneInput.value?.focus()
  })
}

// NurseVO 필드로 업데이트 요청
const saveNurseInfo = async () => {
  if (!nurseInfo.value) return
  try {
    await nurseApi.updateNurseInfo({
      nurseName: nurseInfo.value.nurseName,
      nurseBrth: nurseInfo.value.nurseBrth,
      nurseEmail: nurseInfo.value.nurseEmail,
      nurseTel: nursePhone.value,
      nurseGndr: nurseInfo.value.nurseGndr,
      nurseAddr: nurseAddr.value,
      nurseAddrDtl: nurseAddrDtl.value
    })
    return true
  } catch {
    alertMessage.value = '저장에 실패했습니다'
    showAlertDialog.value = true
    return false
  }
}

// 연락처 저장
const savePhone = async () => {
  const success = await saveNurseInfo()
  if (success) {
    isEditingPhone.value = false
    alertMessage.value = '연락처가 저장되었습니다'
    showAlertDialog.value = true
  }
}

// 주소 검색
const searchAddress = async () => {
  try {
    const result = await openPostcode()
    nurseZipcode.value = result.zonecode
    nurseAddr.value = result.address
    nurseAddrDtl.value = ''
    const success = await saveNurseInfo()
    if (success) {
      alertMessage.value = '주소가 저장되었습니다'
      showAlertDialog.value = true
    }
  } catch {
    console.error('주소 검색 실패')
  }
}

// 주소 저장
const saveAddress = async () => {
  const success = await saveNurseInfo()
  if (success) {
    alertMessage.value = '주소가 저장되었습니다'
    showAlertDialog.value = true
  }
}

// 카드 관리
const setDefaultCard = (cardId: number) => {
  // TODO: API 호출
  console.log('Set default card:', cardId)
  alertMessage.value = '결제 카드가 변경되었습니다'
  showAlertDialog.value = true
}

const confirmDeleteCard = (cardId: number) => {
  cardToDelete.value = cardId
  showDeleteDialog.value = true
}

const deleteCard = () => {
  // TODO: API 호출
  console.log('Delete card:', cardToDelete.value)
  showDeleteDialog.value = false
  alertMessage.value = '카드가 삭제되었습니다'
  showAlertDialog.value = true
}

// 유틸리티 함수
const formatDate = (dateStr: string | undefined): string => {
  if (!dateStr) return ''
  if (dateStr.length === 8) {
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`
  }
  return dateStr
}
</script>

<style scoped>
.empty-message {
  padding: 20px;
  text-align: center;
  color: var(--color-font-gray);
}

.addr-dtl-input {
  flex: 1;
  min-width: 450px;
  border: 1px solid var(--color-border);
  padding: 4px 12px;
  height: 36px;
  border-radius: 5px;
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
