<template>
  <main>
    <slot />
  </main>
</template>

<style scoped>
main {
  width: 100%;
  height: 100dvh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--color-whitegray);
}
</style>
