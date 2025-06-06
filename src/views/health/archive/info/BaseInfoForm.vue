<template>
  <el-form :model="form" label-width="100px">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="姓名">
          <el-input v-model="form.name" :disabled="true" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender" :disabled="true">
            <el-radio label="男" />
            <el-radio label="女" />
            <el-radio label="未知" />
          </el-radio-group>
        </el-form-item>
      </el-col>
   
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="出生日期">
          <el-date-picker v-model="form.birth" type="date" placeholder="选择日期" style="width: 100%" :disabled="true" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="本人电话">
          <el-input v-model="form.phone" :disabled="!editable" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="身份证号">
          <el-input v-model="form.idCard" :disabled="true" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="人群分类">
          <el-select v-model="form.group" placeholder="请选择" :disabled="!editable">
            <el-option v-for="populationClassification in populationClassificationList()" 
              :key="populationClassification.value" 
              :label="populationClassification.label"
              :value="populationClassification.value">
            </el-option>"
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="血型">
          <el-select v-model="form.bloodType" placeholder="请选择" :disabled="!editable">
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="AB" value="AB" />
            <el-option label="O" value="O" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="RH血型">
          <el-select v-model="form.rhType" placeholder="请选择" :disabled="!editable">
            <el-option label="阳性" value="0" />
            <el-option label="阴性" value="1" />
            <el-option label="未知" value="-1" />
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="身高">
          <el-input v-model="form.height" suffix="cm" :disabled="!editable" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="体重">
          <el-input v-model="form.weight" suffix="kg" :disabled="!editable" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="腰围">
          <el-input v-model="form.waist" suffix="cm" :disabled="!editable" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="职业">
          <el-select v-model="form.job" placeholder="请选择" :disabled="!editable">
            <el-option v-for="job in jobList()" :key="job.value" :value="job.value" :label="job.label"/>
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="教育程度">
          <el-select v-model="form.education" placeholder="请选择" :disabled="!editable">
            <el-option v-for="edu in eduList()" :key="edu.value" :value="edu.value" :label="edu.label"/>
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="疾病类型">
          <el-checkbox-group v-model="form.diseaseTypes" :disabled="!editable">
            <el-checkbox v-for="diseaseType in diseaseTypeList()" :key="diseaseType.value" :label="diseaseType.label" :value="diseaseType.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="生活习惯">
          <el-checkbox-group v-model="form.habits" :disabled="!editable">
            <el-checkbox v-for="living in livingHabitList()" :key="living.value" :label="living.label" :value="living.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="健康需求">
          <el-checkbox-group v-model="form.healthNeeds" :disabled="!editable">
            <el-checkbox v-for="healthNeed in healthNeedList()" :key="healthNeed.value" :label="healthNeed.label" :value="healthNeed.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="个人标签">
          <el-input v-model="form.tags" placeholder="输入标签" style="width: 300px;" :disabled="!editable" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="详细地址">
          <el-input v-model="form.detailAddress" :disabled="!editable" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { defineProps, reactive } from 'vue';
import { diseaseTypeList, eduList, healthNeedList, jobList, livingHabitList, populationClassificationList } from './string/info_string.js';


const props = defineProps({
  editable: Boolean
})
const form = reactive({
  name: '李雪',
  gender: '男',
  idCard: '341282199612251282',
  birth: '2025-04-03',
  phone: '18325858588',
  cardNo: '',
  group: '一般人群',
  bloodType: '',
  rhType: '',
  height: '',
  weight: '',
  waist: '',
  job: '',
  education: '',
  diseaseTypes: [],
  habits: [],
  healthNeeds: [],
  province: '北京市',
  city: '市辖区',
  district: '市辖区',
  tags: '',
  detailAddress: '原来如此厚颜无耻',
})
</script> 