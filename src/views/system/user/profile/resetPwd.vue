<template>
   <el-form ref="pwdRef" :model="user" :rules="rules" min-width="180px">
      <el-form-item :label="$t('sys.oldPassword')" prop="oldPassword">
         <el-input v-model="user.oldPassword" :placeholder="$t('sys.placeholderOldPassword')" type="password" show-password />
      </el-form-item>
      <el-form-item :label="$t('sys.newPassword')" prop="newPassword">
         <el-input v-model="user.newPassword" :placeholder="$t('sys.placeholderNewPassword')" type="password" show-password />
      </el-form-item>
      <el-form-item :label="$t('sys.confirmPassword')" prop="confirmPassword">
         <el-input v-model="user.confirmPassword" :placeholder="$t('sys.placeholderConfirmPassword')" type="password" show-password/>
      </el-form-item>
      <el-form-item>
      <el-button type="primary" @click="submit">{{ $t('sys.save') }}</el-button>
      <el-button type="danger" @click="close">{{ $t('sys.close') }}</el-button>
      </el-form-item>
   </el-form>
</template>

<script setup>
import { updateUserPwd } from "@/api/system/user";
import i18n from '@/language'

const { proxy } = getCurrentInstance();

const user = reactive({
  oldPassword: undefined,
  newPassword: undefined,
  confirmPassword: undefined
});

const equalToPassword = (rule, value, callback) => {
  if (user.newPassword !== value) {
    callback(new Error(i18n.global.t('sys.passwordNotSame')));
  } else {
    callback();
  }
};

const rules = ref({
  oldPassword: [{ required: true, message: i18n.global.t('sys.oldPasswordRequired'), trigger: "blur" }],
  newPassword: [{ required: true, message: i18n.global.t('sys.newPasswordRequired'), trigger: "blur" }, { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" }, { pattern: /^[^<>"'|\\]+$/, message: "不能包含非法字符：< > \" ' \\\ |", trigger: "blur" }],
  confirmPassword: [{ required: true, message: i18n.global.t('sys.confirmPasswordRequired'), trigger: "blur" }, { required: true, validator: equalToPassword, trigger: "blur" }]
});

/** 提交按钮 */
function submit() {
  proxy.$refs.pwdRef.validate(valid => {
    if (valid) {
      updateUserPwd(user.oldPassword, user.newPassword).then(response => {
        proxy.$modal.msgSuccess(i18n.global.t('views.editSuccess'));
      });
    }
  });
};

/** 关闭按钮 */
function close() {
  proxy.$tab.closePage();
};
</script>
