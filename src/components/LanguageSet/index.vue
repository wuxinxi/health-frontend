<template>
    <el-dropdown trigger="click" @command="handleSetLanguage">
      <div class="language-icon--style">
        <svg-icon class-name="language-icon" icon-class="language" />
      </div>
      <template #dropdown>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item v-for="item of languageOptions" :key="item.value" :disabled="currentLang === item.value" :command="item.value">
          {{ item.label }}
        </el-dropdown-item>
      </el-dropdown-menu>
      </template>
    </el-dropdown>
  
  </template>
  
  <script setup>
  import { getCurrentLang, languageOptions } from '@/language'
  
  const currentLang = ref(getCurrentLang())
  
  function handleSetLanguage(lang) {
    localStorage.setItem('lang', lang)
    location.reload()
  }
  </script>
  
  <style lang='scss' scoped>
  .language-icon--style {
    font-size: 18px;
    line-height: 50px;
    padding-right: 7px;
  }
  
  </style>
  