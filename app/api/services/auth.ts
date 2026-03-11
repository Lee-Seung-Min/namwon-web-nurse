import axios from 'axios'
import type {
  ApiResponse,
  LoginRequest,
  NurseVO,
  JoinNurseRequest,
  CheckEmailResponse,
  ChangePasswordResponse
} from '../types'

export function useAuthApi() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase

  return {
    // 로그인
    login: async (params: LoginRequest) => {
      const response = await axios.post<NurseVO>(
        `${baseURL}/v1/auth/ext/signinNurse`,
        null,
        { params }
      )
      // 응답 헤더에서 토큰 추출
      const accessToken = response.headers['bizportal-access-token']
      const refreshToken = response.headers['bizportal-refresh-token']
      return {
        data: response.data,
        accessToken,
        refreshToken
      }
    },

    // 회원가입
    register: (data: JoinNurseRequest) =>
      axios.post<ApiResponse>(`${baseURL}/v1/auth/ext/joinNurse`, data),

    // 비밀번호 재설정 이메일 전송
    checkNurseIDEmail: (email: string) =>
      axios.get<ApiResponse<CheckEmailResponse>>(
        `${baseURL}/v1/auth/ext/checkNurseIDEmail`,
        { params: { email } }
      ),

    // 비밀번호 재설정 UUID 확인
    checkNurseUUID: (email: string, uuid: string) =>
      axios.get<ApiResponse<{ nurseId: number }>>(
        `${baseURL}/v1/auth/ext/checkNurseUUID`,
        { params: { email, uuid } }
      ),

    // 비밀번호 변경
    changeNursePwd: (email: string, password: string) =>
      axios.post<ApiResponse<ChangePasswordResponse>>(
        `${baseURL}/v1/auth/ext/changeNursePwd`,
        { email, password }
      ),

    // 토큰 재발급
    updateNurseAtkn: (accessToken: string, refreshToken: string) =>
      axios.post(
        `${baseURL}/v1/auth/ext/updateNurseAtkn`,
        null,
        {
          headers: {
            'bizportal-access-token': accessToken,
            'bizportal-refresh-token': refreshToken
          }
        }
      )
  }
}
