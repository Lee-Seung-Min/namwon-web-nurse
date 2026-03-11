<template>
  <div class="forgot-password-set">
    <div class="logo"></div>
    <h3>비밀번호를 잊으셨나요?</h3>
    <div class="form-set">
      <div class="input-set col full" :class="{ invalid: error }">
        <label>가입시 이메일을 입력해주세요</label>
        <input
          v-model="email"
          type="text"
          placeholder="이메일 주소를 입력해주세요"
          @keyup.enter="handleSubmit"
        />
        <span class="message">{{ error }}</span>
      </div>
    </div>
    <div class="button-set full">
      <button class="btn-lg" :disabled="isLoading" @click="handleSubmit">
        {{ isLoading ? '전송 중...' : '확인' }}
      </button>
    </div>
    <NuxtLink to="/login" class="back-link">로그인으로 돌아가기</NuxtLink>
  </div>

  <Teleport to="body">
  <!-- 성공 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showSuccessDialog }">
    <div class="dialog-bg" @click="navigateTo('/login')"></div>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#15803d">
            <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z" />
          </svg>
          <span class="message">비밀번호 재설정 링크가<br />이메일로 발송되었습니다</span>
          <div class="button-set">
            <button class="btn-lg" @click="navigateTo('/login')">확인</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useAuthApi } from '~/api/services/auth'

definePageMeta({
  layout: 'auth'
})

const authApi = useAuthApi()

const email = ref('')
const error = ref('')
const isLoading = ref(false)
const showSuccessDialog = ref(false)

const handleSubmit = async () => {
  error.value = ''

  if (!email.value.trim()) {
    error.value = '이메일을 입력해 주세요'
    return
  }

  // 이메일 형식 검증
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    error.value = '올바른 이메일 형식이 아닙니다'
    return
  }

  isLoading.value = true

  try {
    const response = await authApi.checkNurseIDEmail(email.value)

    if (response.data.success) {
      showSuccessDialog.value = true
    } else {
      error.value = '입력하신 이메일로 가입한 계정이 없어요. 입력한 정보를 확인해주세요'
    }
  } catch {
    error.value = '입력하신 이메일로 가입한 계정이 없어요. 입력한 정보를 확인해주세요'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.forgot-password-set {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.forgot-password-set .logo {
  width: 80px;
  height: 80px;
  background: url('/img/namwon.png') center no-repeat;
  background-size: contain;
}

.forgot-password-set h3 {
  text-align: center;
}

.forgot-password-set .form-set {
  width: 100%;
}

.forgot-password-set .form-set input {
  width: 100%;
  height: 48px;
}

.forgot-password-set .button-set {
  width: 100%;
}

.forgot-password-set .button-set button {
  width: 100%;
  height: 48px;
}

.forgot-password-set .back-link {
  color: var(--color-font-gray);
  font-size: 14px;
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
