<template>
  <div class="login-set">
    <div class="title">
      <span>내 곁의 주치의,<br />어르신을 위한 스마트 경로당</span>
      <h3>방문 간호사 로그인</h3>
    </div>
    <div class="form-set">
      <div class="input-set" :class="{ invalid: errors.loginId }">
        <label>아이디</label>
        <input
          v-model="form.loginId"
          type="text"
          placeholder="방문 간호사 아이디를 입력해주세요"
          @keyup.enter="handleLogin"
        />
        <span class="message">{{ errors.loginId || '아이디를 입력해주세요' }}</span>
      </div>
      <div class="input-set" :class="{ invalid: errors.loginPw }">
        <label>비밀번호</label>
        <input
          v-model="form.loginPw"
          type="text"
          :class="{ password: !showPassword }"
          placeholder="비밀번호를 입력해주세요"
          @keyup.enter="handleLogin"
        /><i class="ico-pw" :class="{ on: showPassword }" @click="showPassword = !showPassword"></i>
        <span class="message">{{ errors.loginPw || '비밀번호를 입력해주세요' }}</span>
      </div>
    </div>
    <div class="button-set col">
      <NuxtLink to="/forgot-password">비밀번호를 잊으셨나요?</NuxtLink>
      <button class="btn-lg" :disabled="isLoading" @click="handleLogin">
        {{ isLoading ? '로그인 중...' : '로그인' }}
      </button>
      <div class="find-set text-sm">
        <span>아직 회원이 아니신가요?</span>
        <a href="javascript:void(0)" @click="showInquireDialog = true">관리자에게 문의</a>
      </div>
    </div>
  </div>

  <Teleport to="body">
  <!-- 문의 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showInquireDialog }">
    <div class="dialog-bg" @click="showInquireDialog = false"></div>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#9ca3af">
            <path d="M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 .2 40.1S486.3 480 472 480L40 480c-14.3 0-27.6-7.7-34.7-20.1s-7-27.8 .2-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24l0 112c0 13.3 10.7 24 24 24s24-10.7 24-24l0-112c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z" />
          </svg>
          <span class="message">문의전화 : 02-3487-8585</span>
          <div class="button-set">
            <button class="btn-lg" @click="showInquireDialog = false">확인</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 승인 대기 다이얼로그 -->
  <div class="dialog-set sm auto-height" :class="{ on: showPendingDialog }">
    <div class="dialog-bg" @click="showPendingDialog = false"></div>
    <div class="dialog">
      <div class="dialog-body">
        <div class="message-set">
          <svg class="ico32" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="#9ca3af">
            <path d="M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 .2 40.1S486.3 480 472 480L40 480c-14.3 0-27.6-7.7-34.7-20.1s-7-27.8 .2-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24l0 112c0 13.3 10.7 24 24 24s24-10.7 24-24l0-112c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z" />
          </svg>
          <span class="message">아직 관리자 승인이 되지 않았습니다<br />02-332-2245로 문의하시거나<br />잠시후 다시 이용해주세요</span>
          <div class="button-set">
            <button class="btn-lg" @click="showPendingDialog = false">확인</button>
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

interface NurseInfo {
  nurseName: string
  nurseId: number
  nurseEmail: string
}

const authApi = useAuthApi()
const accessToken = useCookie('accessToken')
const refreshToken = useCookie('refreshToken')
const nurseInfo = useCookie<NurseInfo | null>('nurseInfo')

const form = reactive({
  loginId: 'nurse01',
  loginPw: 'qwert'
})

const errors = reactive({
  loginId: '',
  loginPw: ''
})

const isLoading = ref(false)
const showPassword = ref(false)
const showInquireDialog = ref(false)
const showPendingDialog = ref(false)

// 유효성 검사
const validate = () => {
  let isValid = true
  errors.loginId = ''
  errors.loginPw = ''

  if (!form.loginId.trim()) {
    errors.loginId = '아이디를 입력해주세요'
    isValid = false
  }

  if (!form.loginPw.trim()) {
    errors.loginPw = '비밀번호를 입력해주세요'
    isValid = false
  }

  return isValid
}

// 로그인 처리
const handleLogin = async () => {
  if (!validate()) return

  isLoading.value = true
  errors.loginId = ''
  errors.loginPw = ''

  try {
    const result = await authApi.login({
      loginId: form.loginId,
      loginPw: form.loginPw
    })

    // 에러 응답 처리 (HTTP 200이지만 code가 있는 경우)
    const data = result.data as any
    if (data.code && data.code !== 200) {
      errors.loginPw = data.message || '아이디 또는 비밀번호를 다시 확인해주세요'
      return
    }

    // 토큰 저장
    accessToken.value = result.accessToken
    refreshToken.value = result.refreshToken

    // 사용자 정보 저장
    nurseInfo.value = {
      nurseName: result.data.nurseName,
      nurseId: result.data.nurseId,
      nurseEmail: result.data.nurseEmail
    }

    // 비활성화 상태 확인 (nurseStat이 '9'이면 비활성화/승인 대기)
    if (result.data.nurseStat === '9') {
      showPendingDialog.value = true
      return
    }

    // 약관 동의 페이지 또는 대시보드로 이동
    navigateTo('/terms')
  } catch (error: unknown) {
    const err = error as { response?: { status?: number; data?: { code?: number; message?: string } } }
    errors.loginPw = err.response?.data?.message || '아이디 또는 비밀번호를 다시 확인해주세요'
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

.login-set .title span {
  color: var(--color-font-gray);
  line-height: 1.5;
}

.login-set .title h3 {
  margin-top: 24px;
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
  align-items: center;
}

.login-set .button-set > a {
  color: var(--color-font-gray);
  font-size: 14px;
}

.login-set .button-set > button {
  width: 100%;
  height: 48px;
  font-size: 16px;
}

.login-set .button-set .find-set {
  display: flex;
  gap: 8px;
  color: var(--color-font-gray);
}

.login-set .button-set .find-set a {
  color: var(--color-point);
  cursor: pointer;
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
