<template>
  <el-card class="user-card-refined" shadow="never">
    <div class="user-info-container">
      <div class="left-section">
        <div class="avatar-box">
          <UserAvatar 
            :src="userInfo.avatar" 
            :name="userInfo.name" 
            :size="64"
            class="user-avatar"
            @click="navigateToProfile(userInfo.id)"
          />
        </div>
        <div class="info-content">
          <div class="name-row">
            <span class="user-name">{{ userInfo.name }}</span>
            <el-tag 
              size="small" 
              :type="userInfo.gender === 1 ? 'danger' : 'primary'" 
              effect="light"
              class="gender-tag"
            >
              {{ getGender(userInfo.gender) }}
            </el-tag>
            <span class="user-age">{{ calculateAge(userInfo.birthday) }} {{ $t('user.ageSuffix') }}</span>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <el-icon><Iphone /></el-icon>
              <span>{{ desensitizePhoneNumber(userInfo.selfPhone) }}</span>
            </div>
            <div class="detail-item address">
              <el-icon><Location /></el-icon>
              <span :title="userInfo.address">{{ userInfo.address }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="right-section">
        <el-tooltip content="扫码在手机端查看" placement="top">
          <div class="qr-wrapper">
            <canvas ref="qrCanvas" class="qr-canvas"></canvas>
          </div>
        </el-tooltip>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import UserAvatar from '@/components/UserAvatar';
import { calculateAge, desensitizePhoneNumber } from '@/utils';
import QRCode from 'qrcode';
import { computed, onMounted, ref, watch, getCurrentInstance, nextTick } from 'vue';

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
    default: 72
  }
})

const qrCanvas = ref(null)
const publicWebOrigin = (import.meta.env.VITE_APP_PUBLIC_WEB_ORIGIN || window.location.origin).replace(/\/$/, '')

const getGender = (value) => {
  return sys_user_sex.value.find(item => item.value === value+"")?.label || '';
}

// 生成二维码
const generateQRCode = async () => {
  if (!qrCanvas.value) return
  const path = `h5/auth/${props.userInfo.id}`
  const qrData = `${publicWebOrigin}/${path}`

  try {
    await QRCode.toCanvas(qrCanvas.value, qrData, {
      width: props.qrCodeSize,
      height: props.qrCodeSize,
      margin: 1,
      color: {
        dark: '#2d3748',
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

// 监听数据变化
watch(() => props.userInfo, () => {
  nextTick(() => {
    generateQRCode()
  })
}, { deep: true, immediate: true })

onMounted(() => {
  generateQRCode()
})
</script>

<style scoped lang="scss">
.user-card-refined {
  border: 1px solid #f1f5f9;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);

  :deep(.el-card__body) {
    padding: 16px 20px;
  }
}

.user-info-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.left-section {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
  min-width: 0;
}

.avatar-box {
  flex-shrink: 0;
  
  .user-avatar {
    border: 2px solid #fff;
    box-shadow: 0 4px 10px rgba(43, 125, 233, 0.1);
    transition: transform 0.3s;
    cursor: pointer;

    &:hover {
      transform: scale(1.05);
    }
  }
}

.info-content {
  flex: 1;
  min-width: 0;
  
  .name-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;

    .user-name {
      font-size: 18px;
      font-weight: 700;
      color: #1e293b;
    }
    
    .gender-tag {
      border-radius: 4px;
      font-weight: 600;
    }

    .user-age {
      font-size: 14px;
      color: #64748b;
    }
  }

  .detail-row {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    
    .detail-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #475569;

      .el-icon {
        color: #94a3b8;
      }
      
      &.address {
        flex: 1;
        min-width: 200px;
        
        span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
  }
}

.right-section {
  flex-shrink: 0;
  
  .qr-wrapper {
    background: #f8fafc;
    padding: 6px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      border-color: #2b7de9;
      background: #fbfcfe;
    }

    .qr-canvas {
      display: block;
      border-radius: 4px;
    }
  }
}

@media (max-width: 640px) {
  .user-info-container {
    flex-direction: column;
    text-align: center;
    
    .left-section {
      flex-direction: column;
    }
    
    .detail-row {
      justify-content: center;
    }
  }
}
</style>
