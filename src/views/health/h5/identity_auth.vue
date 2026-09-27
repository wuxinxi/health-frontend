<template>
  <div class="verify-container">
    <div class="language-switch">
      <button v-for="item of languageOptions" :key="item.value" :disabled="currentLang === item.value"
        :class="{ active: currentLang === item.value }" @click="handleSetLanguage(item.value)">
        {{ item.label }}
      </button>
    </div>
    <div class="verify-card">
      <div class="verify-title">{{ $t('h5.identityAuth') }}</div>
      <div class="verify-form">
        <div class="input-group">
          <label>{{ $t('h5.verifyIdCard') }}</label>
          <input type="text" v-model="idCardLastFour" maxlength="4" :placeholder="$t('h5.verifyIdCard')"
            @input="handleInput" />
        </div>
        <div class="error-message" v-if="displayErrorMessage">
          {{ displayErrorMessage }}
        </div>
        <button class="verify-button" @click="handleVerify" :disabled="!isValidInput">{{ $t('h5.verifyIdCardButton') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getCurrentLang, languageOptions } from '@/language';
import { createH5ShareLink } from '@/api/health/h5';
import useH5Store from '@/store/modules/h5';
import { getCookie } from '@/utils/auth';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const idCardLastFour = ref('');
const errorMessage = ref('');

const redirect = ref(undefined);

watch(route, (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect;
}, { immediate: true });

const h5Store = useH5Store();

const archiveId = computed(() => {
  const value = route.params.id || route.query.id || h5Store.archiveId || getCookie('id');
  return /^\d+$/.test(String(value || '')) && String(value) !== '0' ? String(value) : '';
});
const canVerify = computed(() => !!archiveId.value);
const shareInvalid = computed(() => route.query.shareInvalid === '1');
const hasAttemptedVerification = ref(false);
const shareInvalidMessage = computed(() => {
  if (!shareInvalid.value || hasAttemptedVerification.value) return '';
  return canVerify.value
    ? '分享授权已过期，请输入身份证后四位重新验证'
    : '当前为旧版分享链接，无法识别档案，请重新分享';
});
const displayErrorMessage = computed(() => errorMessage.value || shareInvalidMessage.value);

const isValidInput = computed(() => {
  return /^[0-9X]{4}$/.test(idCardLastFour.value);
});

const currentLang = ref(getCurrentLang())

function handleSetLanguage(lang) {
  localStorage.setItem('lang', lang)
  location.reload()
}

function handleInput() {
  errorMessage.value = '';
}

async function handleVerify() {
  hasAttemptedVerification.value = true;
  errorMessage.value = '';
  if (!canVerify.value) {
    errorMessage.value = '当前为旧版分享链接，无法识别档案，请重新分享';
    return;
  }
  if (!isValidInput.value) {
    errorMessage.value = '请输入正确的身份证后四位';
    return;
  }
  try {
    await h5Store.validate(archiveId.value, idCardLastFour.value)

    // 登录页与 H5 内容页共用父路由，子路由切换不会重新触发父级守卫。
    // 登录成功后主动生成分享令牌，避免必须刷新页面才能得到 shareToken。
    let shareToken
    try {
      const response = await createH5ShareLink()
      shareToken = response?.data?.shareToken
    } catch (_) {
      // 分享令牌生成失败不应阻断正常登录和查看 H5。
    }

    router.push({
      path: redirect.value || '/h5/me',
      query: {
        id: String(h5Store.archiveId || archiveId.value),
        ...(shareToken ? { shareToken } : {})
      }
    })
  } catch (error) {
    const message = typeof error === 'string' ? error : error?.message;
    errorMessage.value = !message || message === 'error' || message.includes('身份证后四位')
      ? '身份证后四位错误，请重新输入'
      : message;
  }
}
</script>

<style scoped>
.verify-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #4a90e2, #1e50a2);
  padding: 20px;
}

.verify-card {
  width: 100%;
  max-width: 400px;
  background: white;
  border-radius: 15px;
  padding: 30px 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.verify-title {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 30px;
}

.verify-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  font-size: 14px;
  color: #666;
}

.input-group input {
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  outline: none;
  transition: border-color 0.3s;
}

.input-group input:focus {
  border-color: #4a90e2;
}

.error-message {
  color: #ff4d4f;
  font-size: 14px;
  text-align: center;
}

.verify-button {
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.3s;
}

.verify-button:hover {
  background: #357abd;
}

.verify-button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.language-switch {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  overflow: hidden;
  z-index: 2;
}
.language-switch button {
  background: none;
  border: none;
  color: #CCC;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}
.language-switch button.active {
  background: #4a90e2;
  color: #fff;
}
</style>
