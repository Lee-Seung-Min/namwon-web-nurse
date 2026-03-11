import { createApi } from '~/api'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const accessToken = useCookie('accessToken')
  const refreshToken = useCookie('refreshToken')
  const router = useRouter()

  const api = createApi({
    baseURL: config.public.apiBase,
    getToken: () => accessToken.value,
    onUnauthorized: () => {
      accessToken.value = null
      refreshToken.value = null
      if (import.meta.client) router.push('/login')
    }
  })

  return { provide: { api } }
})
