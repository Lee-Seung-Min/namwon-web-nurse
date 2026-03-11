<template>
  <div class="address-set">
    <label>주소</label>
    <input :value="modelValue" type="text" readonly />
    <div class="button-set">
      <button class="btn-dark" @click="handleSearch">우편번호 검색</button>
    </div>
    <input :value="detailAddress" type="text" placeholder="상세주소" @input="$emit('update:detailAddress', ($event.target as HTMLInputElement).value)" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue?: string
  zipCode?: string
  detailAddress?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:zipCode': [value: string]
  'update:detailAddress': [value: string]
}>()

const { open } = useDaumPostcode()

const handleSearch = async () => {
  try {
    const result = await open()
    emit('update:zipCode', result.zonecode)
    emit('update:modelValue', result.address)
  } catch (e) {
    console.error('주소 검색 실패', e)
  }
}
</script>
