<template>
  <div class="login-set">
    <div class="title">
      <h3>비밀번호 변경</h3>
    </div>

    <div class="form-set">
      <div class="input-set" :class="{ invalid: errors.currentPassword }">
        <label>현재 비밀번호</label>
        <input
          v-model="form.currentPassword"
          type="text"
          :class="{ password: !showCurrentPassword }"
          placeholder="현재 비밀번호를 입력해주세요"
        ><i class="ico-pw" :class="{ on: showCurrentPassword }" @click="showCurrentPassword = !showCurrentPassword"/>
        <span class="message">{{ errors.currentPassword }}</span>
      </div>
      <div class="input-set" :class="{ invalid: errors.newPassword }">
        <label>새 비밀번호</label>
        <input
          v-model="form.newPassword"
          type="text"
          :class="{ password: !showNewPassword }"
          placeholder="새 비밀번호를 입력해주세요"
        ><i class="ico-pw" :class="{ on: showNewPassword }" @click="showNewPassword = !showNewPassword"/>
        <span class="message">{{ errors.newPassword }}</span>
      </div>
      <div class="input-set" :class="{ invalid: errors.confirmPassword }">
        <label>새 비밀번호 확인</label>
        <input
          v-model="form.confirmPassword"
          type="text"
          :class="{ password: !showConfirmPassword }"
          placeholder="비밀번호를 다시 입력해주세요"
          @keyup.enter="handleSubmit"
        ><i class="ico-pw" :class="{ on: showConfirmPassword }" @click="showConfirmPassword = !showConfirmPassword"/>
        <span class="message">{{ errors.confirmPassword }}</span>
      </div>
    </div>
    <div class="button-set">
      <button class="btn-lg btn-white" @click="navigateTo('/setting')">취소</button>
      <button class="btn-lg" :disabled="isLoading" @click="handleSubmit">
        {{ isLoading ? '변경 중...' : '변경하기' }}
      </button>
    </div>
  </div>

  <Teleport to="body">
  <!-- 성공 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showSuccessDialog }">
    <div class="dialog-bg" @click="navigateTo('/setting')"/>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#15803d">
            <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z" />
          </svg>
          <span class="message">비밀번호가 성공적으로<br>변경되었습니다</span>
          <div class="button-set">
            <button class="btn-lg" @click="navigateTo('/setting')">확인</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useNurseApi } from '~/api/services/nurse'

definePageMeta({
  layout: 'auth'
})

const nurseApi = useNurseApi()

const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const errors = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const isLoading = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const showSuccessDialog = ref(false)

const validate = () => {
  let isValid = true
  errors.currentPassword = ''
  errors.newPassword = ''
  errors.confirmPassword = ''

  if (!form.currentPassword) {
    errors.currentPassword = '현재 비밀번호를 입력해주세요'
    isValid = false
  }

  if (!form.newPassword) {
    errors.newPassword = '새 비밀번호를 입력해주세요'
    isValid = false
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = '비밀번호를 확인해주세요'
    isValid = false
  } else if (form.newPassword !== form.confirmPassword) {
    errors.confirmPassword = '입력한 비밀번호가 불일치 합니다'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validate()) return

  isLoading.value = true

  try {
    const response = await nurseApi.changeNursePwd({
      currentPassword: form.currentPassword,
      newPassword: form.newPassword
    })

    const data = response.data as any
    if (data.code && data.code !== 200) {
      errors.currentPassword = data.message || '비밀번호 변경에 실패했습니다'
    } else {
      showSuccessDialog.value = true
    }
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } }
    errors.currentPassword = err.response?.data?.message || '비밀번호 변경에 실패했습니다'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.login-set {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.login-set .title {
  text-align: center;
}

.login-set .title h3 {
  margin: 0;
}

.login-set .form-set {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-set .form-set .input-set {
  position: relative;
}

.login-set .form-set .input-set input {
  width: 100%;
  height: 48px;
  padding: 12px 40px 12px 12px;
}

.login-set .form-set .input-set .ico-pw {
  position: absolute;
  right: 12px;
  top: 38px;
}

.login-set .button-set {
  display: flex;
  gap: 8px;
}

.login-set .button-set > button {
  flex: 1;
  height: 48px;
  font-size: 16px;
}

/* 다이얼로그 스타일 */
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
