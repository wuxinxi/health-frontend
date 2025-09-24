<template>
  <el-card>
    <div class="user-info-container">
      <div class="avatar-section">
        <UserAvatar :src="userInfo.avatar" class="avatar" :name="userInfo.name" @click="navigateToProfile(userInfo.id)"/>
      </div>
      <div class="content-section">
        <el-descriptions :column="3" border size="large">
          <el-descriptions-item :label="$t('user.name')">
            {{ userInfo.name }} 
            <el-tag size="small" type="info" style="margin-left: 8px">{{ getGender(userInfo.gender) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item :label="$t('user.age')">{{ calculateAge(userInfo.birthday) }} {{ $t('user.ageSuffix') }}</el-descriptions-item>
          <el-descriptions-item :label="$t('user.phone')">{{ desensitizePhoneNumber(userInfo.selfPhone) }}</el-descriptions-item>
          <el-descriptions-item :label="$t('user.address')" :span="3">{{ userInfo.address }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <div class="qr-section">
        <div class="qr-code-container">
          <canvas ref="qrCanvas" class="qr-code"></canvas>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import UserAvatar from '@/components/UserAvatar';
import { calculateAge, desensitizePhoneNumber } from '@/utils';
import QRCode from 'qrcode';
import { computed, onMounted, ref, watch } from 'vue';

const { proxy } = getCurrentInstance();
const { sys_user_sex } = proxy.useDict('sys_user_sex');

const props = defineProps({
  userInfo: {
    type: Object,
    required: true,
    default: () => ({
      avatar: '',
      name: '',
      gender: 0,
      birthday: '',
      selfPhone: '',
      address: '',
    })
  },
  qrCodeSize: {
    type: Number,    
    default: 80
  }
})

const qrCanvas = ref(null)

const userInitials = computed(() => {
  if (props.userInfo.name) {
    return props.userInfo.name.charAt(0).toUpperCase();
  }
  return '';
});

const getGender = (value) => {
  return sys_user_sex.value.find(item => item.value === value+"")?.label || '';
}

// 生成二维码
const generateQRCode = async () => {
  if (!qrCanvas.value) return
  const path = `h5/auth/${props.userInfo.id}`
  const qrData = `http://healthy.unpos.com.cn/${path}`

  try {
    await QRCode.toCanvas(qrCanvas.value, qrData, {
      width: props.qrCodeSize,
      height: props.qrCodeSize,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })
  } catch (error) {
    console.error('生成二维码失败:', error)
  }
}

function navigateToProfile(id) {
  proxy.$router.push({ path: `/archive/info/${id}` });
}

// 监听二维码数据变化
watch(() => props.userInfo, () => {
  generateQRCode()
}, { immediate: true })

// 组件挂载时生成二维码
onMounted(() => {
  generateQRCode()
})
</script>

<style scoped>
.user-info-container {
  display: flex;
  align-items: center;
  width: 100%;
}

.avatar-section {
  padding:0px 15px;
  flex-shrink: 0;
}

.content-section {
  flex: 1;
  padding: 0 15px;
}

.qr-section {
  margin: 0px 15px;
  flex-shrink: 0;
}

.qr-code-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.qr-code {
  border-radius: 8px;
  border: 2px solid #f0f0f0;
  padding: 5px;
  background: white;
}

.avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  border: 2px solid white;
}

.avatar:hover {
  cursor: pointer;
  border: 2px solid #f0f0f0;
}
</style>