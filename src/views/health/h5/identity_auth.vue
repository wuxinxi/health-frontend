<template>
  <div class="verify-container">
    <div class="verify-card">
      <div class="verify-title">身份验证</div>
      <div class="verify-form">
        <div class="input-group">
          <label>请输入身份证后四位</label>
          <input type="text" v-model="idCardLastFour" maxlength="4" placeholder="请输入身份证后四位" />
        </div>
        <div class="error-message" v-if="errorMessage">{{ errorMessage }}</div>
        <button class="verify-button" @click="handleVerify" :disabled="!isValidInput">验证</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import useH5Store  from '@/store/modules/h5';

const route = useRoute();
const router = useRouter();
const idCardLastFour = ref('');
const errorMessage = ref('');

const redirect = ref(undefined);

watch(route, (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect;
}, { immediate: true });

const h5Store = useH5Store();

const isValidInput = computed(() => {
  return /^\d{4}$/.test(idCardLastFour.value);
});

async function handleVerify() {
  if (!isValidInput.value) {
    errorMessage.value = '请输入正确的身份证后四位';
    return;
  }
  h5Store.validate(route.params.id, idCardLastFour.value).then(res => {
    router.push({ path: redirect.value || "/h5/me"});
  })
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
</style>