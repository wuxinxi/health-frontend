<template>
  <el-form :model="form" label-width="100px">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.name')">
          <el-input v-model="form.name" :disabled="true" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.gender')">
          <el-radio-group v-model="form.gender" :disabled="true">
            <el-radio :label="$t('common.male')" :value="0" />
            <el-radio :label="$t('common.female')" :value="1" />
          </el-radio-group>
        </el-form-item>
      </el-col>
   
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('views.birthday')">
          <el-date-picker v-model="form.birthday" type="date" placeholder="选择日期" style="width: 100%" :disabled="true" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.phone')">
          <el-input v-model="form.phone" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.idCard')">
          <el-input v-model="form.idCard" :disabled="true" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.populationClassification.populationClassification')">
          <el-select v-model="form.groupName" :placeholder="$t('views.pleaseSelect')">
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
          <el-select v-model="form.bloodType" :placeholder="$t('views.pleaseSelect')">
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="AB" value="AB" />
            <el-option label="O" value="O" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="RH血型">
          <el-select v-model="form.rhType" :placeholder="$t('views.pleaseSelect')">
            <el-option label="阳性" value="0" />
            <el-option label="阴性" value="1" />
            <el-option label="未知" value="-1" />
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('views.rtcf.bodyDetail.height')">
          <el-input v-model="form.height" suffix="cm" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.rtcf.bodyDetail.weight')">
          <el-input v-model="form.weight" suffix="kg" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.whr.indicators.waistLine')">
          <el-input v-model="form.waist" suffix="cm" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.jobs.job')">
          <el-select v-model="form.job" :placeholder="$t('views.pleaseSelect')">
            <el-option v-for="job in jobList()" :key="job.value" :value="job.value" :label="job.label"/>
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.edu.edu')">
          <el-select v-model="form.education" :placeholder="$t('views.pleaseSelect')">
            <el-option v-for="edu in eduList()" :key="edu.value" :value="edu.value" :label="edu.label"/>
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseaseType.diseaseType')">
          <el-checkbox-group v-model="form.diseaseTypes">
            <el-checkbox v-for="diseaseType in diseaseTypeList()" :key="diseaseType.value" :label="diseaseType.label" :value="diseaseType.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.livingHabits.livingHabits')">
          <el-checkbox-group v-model="form.habits">
            <el-checkbox v-for="item in livingHabitList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.healthNeeds.healthNeeds')">
          <el-checkbox-group v-model="form.healthNeeds">
            <el-checkbox v-for="item in healthNeedList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.tags.tag')">
          <el-checkbox-group v-model="form.tags">
            <el-checkbox v-for="item in tagList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('views.address')">
          <el-input v-model="form.address" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { updateArchive } from "@/api/health/archive";
import { getArchiveBasicByArchiveId, saveOrUpdateArchiveBasic } from '@/api/health/archive_info';

import { onMounted, reactive } from 'vue';
import { diseaseTypeList, eduList, healthNeedList, jobList, livingHabitList, populationClassificationList, tagList } from './string/info_string';
const { proxy } = getCurrentInstance()


const lastPhone = ref('')
const lastAddress = ref('')

const form = reactive({
  id: '',
  archiveId: '',
  name: '',
  gender: '',
  idCard: '',
  birthday: '',
  phone: '',
  groupName: '',
  bloodType: '',
  rhType: '',
  height: '',
  weight: '',
  waist: '',
  job: '',
  education: '',
  diseaseTypes: [],
  tags: [],
  habits: [],
  healthNeeds: [],
  address: '',
})

onMounted(() => {
  const archiveId = proxy.$route.params.id
  form.archiveId = archiveId
  getArchiveBasicByArchiveId(archiveId).then((res) => {
    if(res.data) {
      Object.assign(form, res.data)
      lastPhone.value = form.phone
      lastAddress.value = form.address
    }
  })
})

function handleUpdateClick() {

  if(form.phone !== lastPhone.value || form.address !== lastAddress.value) {
    const archive = {
      id: form.archiveId,
      selfPhone: form.phone,
      address: form.address
    }
    updateArchive(archive).then((res) => {
      proxy.$message.success(res.msg)
    })
  }

  saveOrUpdateArchiveBasic(form).then((res) => {
    proxy.$message.success(res.msg)
  })
}

defineExpose({
  handleUpdateClick,
})

</script> 