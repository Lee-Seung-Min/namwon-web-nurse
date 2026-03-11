<template>
  <div class="terms-set">
    <div class="logo"></div>
    <h3>회원약관동의</h3>
    <p class="desc">회원 가입을 위해서 아래의 서비스 이용약관, 개인정보 수집 및 이용에 대한 안내를 읽고 동의해주세요</p>

    <div class="terms-list">
      <!-- 전체 동의 -->
      <div class="check-set">
        <input
          id="agreeAll"
          type="checkbox"
          :checked="isAllAgreed"
          @change="handleAllAgree"
        />
        <label for="agreeAll">모든 약관에 동의합니다.</label>
      </div>

      <div class="divider"></div>

      <!-- 개별 약관 -->
      <div v-for="term in pendingTerms" :key="term.trmsId" class="terms-item">
        <div class="check-set">
          <input
            :id="`term-${term.trmsId}`"
            v-model="agreedTerms"
            type="checkbox"
            :value="term.trmsId"
          />
          <label :for="`term-${term.trmsId}`">{{ term.trmsName }}</label>
        </div>
        <a
          v-if="term.trmsPath"
          href="javascript:void(0)"
          class="view-link"
          @click="openTermsPopup(term.trmsPath)"
        >
          보기
        </a>
      </div>
    </div>

    <div class="button-set full">
      <button class="btn-lg" :disabled="!canProceed || isLoading" @click="handleSubmit">
        {{ isLoading ? '저장 중...' : '다음' }}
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
import type { TermsVO } from '~/api/types'

definePageMeta({
  layout: 'auth'
})

const nurseApi = useNurseApi()

const terms = ref<TermsVO[]>([])
const agreedTerms = ref<string[]>([])
const isLoading = ref(false)
const showAlertDialog = ref(false)
const alertMessage = ref('')

// 동의하지 않은 약관만 표시
const pendingTerms = computed(() =>
  terms.value.filter((term) => term.agrYon === 'N')
)

// 전체 동의 여부
const isAllAgreed = computed(() =>
  pendingTerms.value.length > 0 &&
  pendingTerms.value.every((term) => agreedTerms.value.includes(term.trmsId))
)

// 필수 약관 동의 완료 여부
const canProceed = computed(() =>
  pendingTerms.value.every((term) => agreedTerms.value.includes(term.trmsId))
)

// 약관 목록 조회
onMounted(async () => {
  try {
    const response = await nurseApi.getTermsList()
    const data = response.data

    // 이미 모든 약관에 동의한 경우 대시보드로 이동
    if (data.allAgreed) {
      navigateTo('/dashboard')
      return
    }

    terms.value = data.terms || []
  } catch {
    alertMessage.value = '약관 정보를 불러오는데 실패했습니다'
    showAlertDialog.value = true
  }
})

// 전체 동의 처리
const handleAllAgree = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.checked) {
    agreedTerms.value = pendingTerms.value.map((term) => term.trmsId)
  } else {
    agreedTerms.value = []
  }
}

// 약관 팝업 열기
const openTermsPopup = (url: string) => {
  window.open(url, '_blank', 'width=600,height=800')
}

// 약관 동의 저장
const handleSubmit = async () => {
  if (!canProceed.value) {
    alertMessage.value = '모든 필수 약관에 동의해주세요'
    showAlertDialog.value = true
    return
  }

  isLoading.value = true

  try {
    const trmsIds = agreedTerms.value.map((id) => parseInt(id, 10))
    const response = await nurseApi.saveTermsAgree(trmsIds)

    if (response.data.success) {
      navigateTo('/dashboard')
    } else {
      alertMessage.value = '약관 동의 저장에 실패했습니다'
      showAlertDialog.value = true
    }
  } catch {
    alertMessage.value = '약관 동의 저장에 실패했습니다'
    showAlertDialog.value = true
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.terms-set {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.terms-set .logo {
  width: 80px;
  height: 80px;
  background: url('/img/namwon.png') center no-repeat;
  background-size: contain;
}

.terms-set h3 {
  text-align: center;
}

.terms-set .desc {
  text-align: center;
  color: var(--color-font-gray);
  line-height: 1.5;
}

.terms-set .terms-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.terms-set .divider {
  width: 100%;
  height: 1px;
  background-color: var(--color-border);
}

.terms-set .terms-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.terms-set .view-link {
  color: var(--color-point);
  font-size: 14px;
}

.terms-set .button-set {
  width: 100%;
  margin-top: 16px;
}

.terms-set .button-set button {
  width: 100%;
  height: 48px;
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
