<template>
  <div></div>
</template>

<script setup lang="ts">
// 메인 페이지 - 로그인 여부에 따라 리다이렉트
const accessToken = useCookie('accessToken')

onMounted(() => {
  if (accessToken.value) {
    navigateTo('/dashboard')
  } else {
    navigateTo('/login')
  }
})
</script>
