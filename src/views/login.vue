<template>
  <div class="login">
    <!-- 系统标题区域 -->
    <div class="title-container" v-if="!isMobile">
      <h2 class="system-title">{{ $t('common.systemTitle') }}</h2>
    </div>
    
    <div class="login-container">
      <!-- 登录内容区域 -->
      <div class="login-content"> 
        <!-- 左侧图片区域 -->
        <div class="login-image-section" v-if="!isMobile">
          <img src="../assets/images/login-img.png" class="login-img" />
        </div>

        <!-- 右侧登录表单区域 -->
        <div class="login-form-section">
          <el-form ref="loginRef" :model="loginForm" :rules="loginRules" class="login-form">
            <h3 class="form-title">{{ $t('sys.userLogin') }}</h3>
            
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                type="text"
                size="large"
                auto-complete="off"
                :placeholder="$t('sys.account')"
              >
                <template #prefix><svg-icon icon-class="user" class="el-input__icon input-icon" /></template>
              </el-input>
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                size="large"
                auto-complete="off"
                :placeholder="$t('sys.password')"
                @keyup.enter="handleLogin"
              >
                <template #prefix><svg-icon icon-class="password" class="el-input__icon input-icon" /></template>
              </el-input>
            </el-form-item>
            
            <el-form-item prop="code" v-if="captchaEnabled">
              <div class="captcha-container">
                <el-input
                  v-model="loginForm.code"
                  size="large"
                  auto-complete="off"
                  :placeholder="$t('sys.verifyCode')"
                  class="captcha-input"
                  @keyup.enter="handleLogin"
                >
                  <template #prefix><svg-icon icon-class="validCode" class="el-input__icon input-icon" /></template>
                </el-input>
                <div class="login-code">
                  <img :src="codeUrl" @click="getCode" class="login-code-img"/>
                </div>
              </div>
            </el-form-item>
            
            <el-checkbox v-model="loginForm.rememberMe" class="remember-checkbox">{{ $t('sys.rememberPassword') }}</el-checkbox>
            
            <el-form-item class="login-button-item">
              <el-button
                :loading="loading"
                size="large"
                type="primary"
                class="login-button"
                @click.prevent="handleLogin"
              >
                <span v-if="!loading">{{ $t('sys.login') }}</span>
                <span v-else>{{ $t('sys.loginIng') }}</span>
              </el-button>
              <div class="register-link" v-if="register">
                <router-link class="link-type" :to="'/register'">立即注册</router-link>
              </div>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>
   
    <!-- 底部版权信息 -->
    <div class="el-login-footer">
      <span>Copyright © 物土智能 All Rights Reserved.</span>
    </div>
  </div>
</template>

<script setup>
import { getCodeImg } from "@/api/login";
import useUserStore from '@/store/modules/user';
import { decrypt, encrypt } from "@/utils/jsencrypt";
import Cookies from "js-cookie";
import i18n from '@/language'

const title = import.meta.env.VITE_APP_TITLE;
const userStore = useUserStore();
const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance();

const isMobile = ref(false);

function isMobileDevice() {
  const isMobileUA = /Mobile|iP(hone|od|ad)|Android|BlackBerry|IEMobile|Kindle|NetFront|Silk-Accelerated|(hpw|web)OS|Fennec|Minimo|Opera M(obi|ini)|Blazer|Dolfin|Dolphin|Skyfire|Zune/i.test(navigator.userAgent);
  const isSmallScreen = window.innerWidth < 768;
  return isMobileUA && isSmallScreen;
}

onMounted(() => {
  isMobile.value = isMobileDevice();
});

const loginForm = ref({
  username: "",
  password: "",
  rememberMe: false,
  code: "",
  uuid: ""
});

const loginRules = {
  username: [{ required: true, trigger: "blur", message: i18n.global.t('sys.placeholderAccount') }],
  password: [{ required: true, trigger: "blur", message: i18n.global.t('sys.placeholderPassword') }],
  code: [{ required: true, trigger: "change", message: i18n.global.t('sys.placeholderVerifyCode') }]
};

const codeUrl = ref("");
const loading = ref(false);
// 验证码开关
const captchaEnabled = ref(true);
// 注册开关
const register = ref(false);
const redirect = ref(undefined);

watch(route, (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect;
}, { immediate: true });

function handleLogin() {
  proxy.$refs.loginRef.validate(valid => {
    if (valid) {
      loading.value = true;
      // 勾选了需要记住密码设置在 cookie 中设置记住用户名和密码
      if (loginForm.value.rememberMe) {
        Cookies.set("username", loginForm.value.username, { expires: 30 });
        Cookies.set("password", encrypt(loginForm.value.password), { expires: 30 });
        Cookies.set("rememberMe", loginForm.value.rememberMe, { expires: 30 });
      } else {
        // 否则移除
        Cookies.remove("username");
        Cookies.remove("password");
        Cookies.remove("rememberMe");
      }
      // 调用action的登录方法
      userStore.login(loginForm.value).then(() => {
        const query = route.query;
        const otherQueryParams = Object.keys(query).reduce((acc, cur) => {
          if (cur !== "redirect") {
            acc[cur] = query[cur];
          }
          return acc;
        }, {});
        router.push({ path: redirect.value || "/", query: otherQueryParams });
      }).catch(() => {
        loading.value = false;
        // 重新获取验证码
        if (captchaEnabled.value) {
          getCode();
        }
      });
    }
  });
}

function getCode() {
  getCodeImg().then(res => {
    captchaEnabled.value = res.captchaEnabled === undefined ? true : res.captchaEnabled;
    if (captchaEnabled.value) {
      codeUrl.value = "data:image/gif;base64," + res.img;
      loginForm.value.uuid = res.uuid;
    }
  });
}

function getCookie() {
  const username = Cookies.get("username");
  const password = Cookies.get("password");
  const rememberMe = Cookies.get("rememberMe");
  loginForm.value = {
    username: username === undefined ? loginForm.value.username : username,
    password: password === undefined ? loginForm.value.password : decrypt(password),
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
  };
}

getCode();
getCookie();
</script>

<style lang='scss' scoped>
.login {
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  box-sizing: border-box;
  background-color: #f0f2f5;
}

.login-container {
  height: 76vh;
  margin: 12vh 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
  width: 100%;
  background-image: url("../assets/images/login-bg.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.title-container {
  position: absolute;
  top: 0;
  height: 12vh;
  padding-left: 166px;
  width: 100%;
  display: flex;
  justify-content: start;
  align-items: center;
  z-index: 10;
}

.system-title {
  font-family: STKaiti;
  font-weight: 600;
  font-size: 51px;
  color: #084a83;
  letter-spacing: 3px;
  text-decoration: #084a83;
  background-image: -webkit-gradient(linear,0 0,0 100%,from(#0d4bba),to(#1e8be0));
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0;
  white-space: nowrap;
}

.login-content {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 60px;
  width: 100%;
  max-width: 1200px;
  padding-right: 80px;
}

.login-image-section {
  flex: 1;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  max-width: 500px;
}

.login-img {
  width: 100%;
  height: auto;
  max-width: 400px;
  object-fit: contain;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
}

.login-form-section {
  flex: 0 0 auto;
  max-width: 440px;
  min-width: 380px;
}

.login-form {
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 25px 35px 20px 35px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  
  .el-input {
    height: 48px;
    input {
      height: 48px;
      border-radius: 8px;
      font-size: 16px;
    }
  }
  
  .input-icon {
    height: 48px;
    width: 16px;
    margin-left: 0px;
  }
}

.form-title {
  margin: 0 0 35px 0;
  text-align: center;
  color: #707070;;
  font-weight: 500;
  letter-spacing: 1px;
}

.captcha-container {
  display: flex;
  gap: 12px;
  align-items: center;
}

.captcha-input {
  flex: 1;
}

.login-code {
  width: 120px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  img {
    cursor: pointer;
    height: 48px;
    border-radius: 6px;
    border: 1px solid #dcdfe6;
    transition: all 0.3s ease;
    
    &:hover {
      border-color: #409eff;
      transform: scale(1.02);
    }
  }
}

.remember-checkbox {
  margin: 0 0 25px 0;
  font-size: 14px;
  color: #666;
}

.login-button-item {
  margin-bottom: 0;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  margin-bottom: 15px;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
  }
}

.register-link {
  text-align: right;
  
  .link-type {
    color: #409eff;
    text-decoration: none;
    font-size: 14px;
    transition: color 0.3s ease;
    
    &:hover {
      color: #66b1ff;
      text-decoration: underline;
    }
  }
}

.el-login-footer {
  position: absolute;
  bottom: 0;
  right: 0;
  left: 0;
  height: 50px;
  line-height: 50px;
  text-align: center;
  font-family: Arial, sans-serif;
  font-size: 12px;
  letter-spacing: 1px;
}

// 平板设备 (768px - 1024px)
@media (min-width: 768px) and (max-width: 1024px) {
  .login-content {
    gap: 40px;
    max-width: 900px;
    padding-right: 60px;
  }
  
  .login-form {
    padding: 25px 30px 20px 30px;
    max-width: 360px;
  }
  
  .title-container {
    height: 12vh;
  }
  
  .system-title {
    font-size: 40px;
  }
  
  .form-title {
    font-size: 24px;
    margin-bottom: 30px;
  }
}

// 手机设备 (最大 767px)
@media (max-width: 767px) {
  .login-container {
    padding: 15px;
    min-height: 100vh;
    margin: 0;
  }
  
  .login-content {
    flex-direction: column;
    gap: 30px;
    width: 100%;
    justify-content: center;
    padding-right: 0;
  }
  
  .login-form-section {
    width: 100%;
    max-width: 100%;
    min-width: auto;
    flex: 1;
  }
  
  .login-form {
    padding: 20px 25px 15px 25px;
    margin: 0;
    width: 100%;
    max-width: 100%;
  }
  
  .form-title {
    font-size: 22px;
    margin-bottom: 25px;
  }
  
  .captcha-container {
    flex-direction: column;
    gap: 10px;
  }
  
  .login-code {
    width: 100%;
    height: 48px;
  }
  
  .login-code img {
    width: 100%;
    height: 48px;
  }

  .el-login-footer {
    color: white;
  }
}

// 大屏幕设备 (最小 1200px)
@media (min-width: 1200px) {
  .login-content {
    gap: 80px;
    max-width: 1400px;
    padding-right: 80px;
  }
  
  .login-form {
    padding: 30px 40px 25px 40px;
    max-width: 420px;
  }
  
  .title-container {
    height: 12vh;
  }
  
  .form-title {
    font-size: 26px;
    margin-bottom: 40px;
  }
}

// 超宽屏设备 (最小 1600px)
@media (min-width: 1600px) {
  .login-content {
    gap: 100px;
    max-width: 1600px;
    padding-right: 100px;
  }
  
  .login-form {
    padding: 35px 45px 30px 45px;
    max-width: 460px;
  }
  
  .title-container {
    height: 12vh;
  }

  .form-title {
    font-size: 30px;
    margin-bottom: 40px;
  }
}
</style>
