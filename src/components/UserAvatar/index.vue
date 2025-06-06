<template>
  <el-avatar
    :size="size"
    :src="avatarUrl"
    :class="className"
  >
    <span v-if="!avatarUrl && name">{{ userInitials }}</span>
    <el-icon v-else-if="!avatarUrl"><UserFilled /></el-icon>
  </el-avatar>
</template>

<script setup>
import { computed, onBeforeUnmount } from 'vue'
import { UserFilled } from '@element-plus/icons-vue'

const props = defineProps({
  src: {
    type: String,
    default: ''
  },
  name: {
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
  if (!props.src || props.src === undefined || props.src === '') return null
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
      return null
    }
  }
  if (props.src.startsWith('http://') || props.src.startsWith('https://')) return props.src
  return null
})

const userInitials = computed(() => {
  if (props.name) {
    return props.name.charAt(0).toUpperCase();
  }
  return '';
});

onBeforeUnmount(() => {
  if (avatarUrl.value && avatarUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(avatarUrl.value)
  }
})
</script>