<template>
  <div class="login-set">
    <div class="title">
      <h3>비밀번호 재설정</h3>
    </div>

    <template v-if="!isValidLink">
      <div class="form-set">
        <div class="input-set" :class="{ invalid: errors.password }">
          <label>새 비밀번호 입력</label>
          <input
            v-model="form.password"
            type="text"
            :class="{ password: !showPassword }"
            placeholder="8~16자 영문 대소문자, 숫자 조합"
          ><i class="ico-pw" :class="{ on: showPassword }" @click="showPassword = !showPassword"/>
          <span class="message">{{ errors.password || '8~16자 영문 대소문자, 숫자 조합해 주세요' }}</span>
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
          <span class="message">{{ errors.confirmPassword || '입력한 비밀번호가 불일치 합니다' }}</span>
        </div>
      </div>
      <div class="button-set">
        <button class="btn-lg" :disabled="isLoading" @click="handleSubmit">
          {{ isLoading ? '변경 중...' : '확인' }}
        </button>
      </div>
    </template>

    <template v-else>
      <div class="invalid-link">
        <p>유효하지 않은 링크입니다.</p>
        <NuxtLink to="/login" class="back-link">로그인으로 돌아가기</NuxtLink>
      </div>
    </template>
  </div>

  <Teleport to="body">
  <!-- 성공 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showSuccessDialog }">
    <div class="dialog-bg" @click="navigateTo('/login')"/>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#15803d">
            <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z" />
          </svg>
          <span class="message">비밀번호가 성공적으로<br >변경되었습니다</span>
          <div class="button-set">
            <button class="btn-lg" @click="navigateTo('/login')">로그인하기</button>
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

const route = useRoute()
const authApi = useAuthApi()

const form = reactive({
  password: '',
  confirmPassword: ''
})

const errors = reactive({
  password: '',
  confirmPassword: ''
})

const isLoading = ref(false)
const isValidLink = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const showSuccessDialog = ref(false)

// URL에서 email과 uuid 파라미터 추출
const email = computed(() => route.query.email as string)
const uuid = computed(() => route.query.key as string)

// 링크 유효성 검증
onMounted(async () => {
  if (!email.value || !uuid.value) {
    isValidLink.value = false
    return
  }

  try {
    const response = await authApi.checkNurseUUID(email.value, uuid.value)
    isValidLink.value = response.data.success
  } catch {
    isValidLink.value = false
  }
})

// 비밀번호 유효성 검사
const validatePassword = (password: string) => {
  // 8~16자 영문 대소문자, 숫자 조합
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,16}$/
  return regex.test(password)
}

const validate = () => {
  let isValid = true
  errors.password = ''
  errors.confirmPassword = ''

  if (!form.password) {
    errors.password = '비밀번호를 입력해주세요'
    isValid = false
  } else if (!validatePassword(form.password)) {
    errors.password = '8~16자 영문 대소문자, 숫자 조합해 주세요'
    isValid = false
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = '비밀번호를 확인해주세요'
    isValid = false
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = '입력한 비밀번호가 불일치 합니다'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validate()) return

  isLoading.value = true

  try {
    const response = await authApi.changeNursePwd(email.value, form.password)

    if (response.data.success) {
      showSuccessDialog.value = true
    } else {
      errors.password = response.data.message || '비밀번호 변경에 실패했습니다'
    }
  } catch {
    errors.password = '비밀번호 변경에 실패했습니다'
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
  flex-direction: column;
  align-items: center;
}

.login-set .button-set > button {
  width: 100%;
  height: 48px;
  font-size: 16px;
}

.login-set .invalid-link {
  text-align: center;
  color: var(--color-font-gray);
}

.login-set .invalid-link .back-link {
  display: inline-block;
  margin-top: 16px;
  color: var(--color-point);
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
