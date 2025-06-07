<template>
  <el-form :model="form" label-width="100px">
    <h4>健康状况</h4>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.symptoms.symptoms')">
          <el-checkbox-group v-model="form.symptoms" :disabled="!editable">
            <el-checkbox v-for="item in symptomsList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.medicationHistory.medicationHistory')">
          <el-checkbox-group v-model="form.medicationHistory" :disabled="!editable">
            <el-checkbox v-for="item in medicationHistoryList()" :key="item.value" :label="item.label"  :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.drugAllergy.drugAllergy')">
          <el-checkbox-group v-model="form.drugAllergy" :disabled="!editable">
            <el-checkbox v-for="item in drugAllergyList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.itemAllergy.itemAllergy')">
          <el-checkbox-group v-model="form.itemAllergy" :disabled="!editable">
            <el-checkbox v-for="item in itemAllergyList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.exposure.exposure')">
          <el-checkbox-group v-model="form.exposure" :disabled="!editable">
            <el-checkbox v-for="item in exposureList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.geneticHistory.geneticHistory')">
          <el-checkbox-group v-model="form.geneticHistory" :disabled="!editable">
            <el-checkbox v-for="item in geneticHistoryList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { defineProps, reactive } from 'vue';
import { drugAllergyList, exposureList, geneticHistoryList, itemAllergyList, medicationHistoryList, symptomsList } from './string/info_string';
const props = defineProps({
  editable: Boolean
})
const form = reactive({
  habits: [],
  healthNeeds: [],
  diseaseNeeds: [],
  tags: '',
  detailAddress: '',
  symptoms: [],
  medicationHistory: [],
  drugAllergy: [],
  itemAllergy: [],
  exposure: [],
  geneticHistory: [],
})
</script> 