<template>
  <div>
    <div class="header-set">
      <header>
        <div class="logo" @click="navigateTo('/dashboard')"></div>
        <nav>
          <ul>
            <li :class="{ active: currentRoute === '/dashboard' }" @click="navigateTo('/dashboard')">
              <h6>대시보드</h6>
            </li>
            <li :class="{ active: currentRoute === '/senior' }" @click="navigateTo('/senior')">
              <h6>어르신 관리</h6>
            </li>
            <li :class="{ active: currentRoute.startsWith('/schedule') }" @click="navigateTo('/schedule')">
              <h6>진료 관리</h6>
            </li>
            <li :class="{ active: currentRoute === '/prescription' }" @click="navigateTo('/prescription')">
              <h6>처방 관리</h6>
            </li>
            <li :class="{ active: currentRoute === '/payment' }" @click="navigateTo('/payment')">
              <h6>결제 관리</h6>
            </li>
          </ul>
        </nav>
        <div class="info-set">
          <span class="text-lg text-bold"><span class="text-blue">{{ nurseName }}</span> 방문 간호사</span>
          <i class="ico-setting" @click="navigateTo('/setting')"></i>
        </div>
      </header>
    </div>

    <main>
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const currentRoute = computed(() => route.path)

// 간호사 정보 (로그인 후 저장된 정보)
const nurseInfo = useCookie<{ nurseName?: string }>('nurseInfo')
const nurseName = computed(() => nurseInfo.value?.nurseName || '간호사')
</script>
