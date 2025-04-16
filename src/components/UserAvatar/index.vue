<template>
  <el-avatar
    :size="size"
    :src="avatarUrl"
    :class="className"
  />
</template>

<script setup>
import { computed, onBeforeUnmount } from 'vue'
import defaultAvatar from '@/assets/images/icon_avatar.png'

const props = defineProps({
  src: {
    type: String,
    default: ''
  },
  size: {
    type: [Number, String],
    default: 100
  },
  className: {
    type: String,
    default: ''
  }
})

const isBase64Image = (str) => {
  try {
    return str.startsWith('data:image') || str.startsWith('data:application/octet-stream')
  } catch {
    return false
  }
}

const avatarUrl = computed(() => {
  if (!props.src) return defaultAvatar
  if (isBase64Image(props.src)) {
    try {
      const byteString = atob(props.src.split(',')[1])
      const mimeString = props.src.split(',')[0].split(':')[1].split(';')[0]
      const ab = new ArrayBuffer(byteString.length)
      const ia = new Uint8Array(ab)
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i)
      }
      const blob = new Blob([ab], { type: mimeString })
      return URL.createObjectURL(blob)
    } catch (e) {
      console.error('Base64 解码失败:', e)
      return defaultAvatar
    }
  }
  if (props.src.startsWith('http://') || props.src.startsWith('https://')) return props.src
  return defaultAvatar
})

onBeforeUnmount(() => {
  if (avatarUrl.value && avatarUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(avatarUrl.value)
  }
})
</script>