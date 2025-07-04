<template>
  <el-form :model="form" label-width="100px" :rules="rules" ref="archiveBasicRef">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.name')" prop="name">
          <el-input v-model="form.name" :disabled="isEdit" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.gender')" prop="gender">
          <el-radio-group v-model="form.gender" :disabled="isEdit">
            <el-radio :label="$t('common.male')" :value="0" />
            <el-radio :label="$t('common.female')" :value="1" />
          </el-radio-group>
        </el-form-item>
      </el-col>

    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('views.birthday')" prop="birthday">
          <el-date-picker v-model="form.birthday" type="date" placeholder="选择日期" style="width: 100%"
            value-format="YYYY-MM-DD" :disabled="isEdit" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.phone')" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('views.idCard')" prop="idCard">
          <el-input v-model="form.idCard" :disabled="isEdit" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.populationClassification.populationClassification')">
          <el-select v-model="form.groupName" :placeholder="$t('views.pleaseSelect')">
            <el-option v-for="populationClassification in populationClassificationList()"
              :key="populationClassification.value" :label="populationClassification.label"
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
            <el-option v-for="job in jobList()" :key="job.value" :value="job.value" :label="job.label" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.edu.edu')">
          <el-select v-model="form.education" :placeholder="$t('views.pleaseSelect')">
            <el-option v-for="edu in eduList()" :key="edu.value" :value="edu.value" :label="edu.label" />
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseaseType.diseaseType')">
          <el-checkbox-group v-model="form.diseaseTypes">
            <el-checkbox v-for="diseaseType in diseaseTypeList()" :key="diseaseType.value" :label="diseaseType.label"
              :value="diseaseType.value" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.livingHabits.livingHabits')">
          <el-checkbox-group v-model="form.habits">
            <el-checkbox v-for="item in livingHabitList()" :key="item.value" :label="item.label" :value="item.value" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.healthNeeds.healthNeeds')">
          <el-checkbox-group v-model="form.healthNeeds">
            <el-checkbox v-for="item in healthNeedList()" :key="item.value" :label="item.label" :value="item.value" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.tags.tag')">
          <el-checkbox-group v-model="form.tags">
            <el-checkbox v-for="item in tagList()" :key="item.value" :label="item.label" :value="item.value" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('views.address')" prop="address">
          <el-input v-model="form.address" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { addArchiveDetail, updateArchive } from "@/api/health/archive";
import { getArchiveBasicByArchiveId, saveOrUpdateArchiveBasic } from '@/api/health/archive_info';
import { REFRESH_ARCHIVE_LIST } from "@/constants/bus_constants";
import i18n from '@/language';
import emitter from "@/utils/bus";
import { diseaseTypeList, eduList, healthNeedList, jobList, livingHabitList, populationClassificationList, tagList } from './string/info_string';
const { proxy } = getCurrentInstance()

const isEdit = ref(true)

const lastPhone = ref('')
const lastAddress = ref('')

const props = defineProps({
  otherInfoInstance: {
    type: Object,
    required: true
  }
})

const data = reactive({
  form: {
    id: '',
    name: '',
    archiveId: '',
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
  },
  rules: {
    address: [
      { required: true, message: i18n.global.t('views.required.address'), trigger: "blur" }
    ],
    birthday: [
      { required: true, message: i18n.global.t('views.required.birthday'), trigger: "blur" }
    ],
    gender: [
      { required: true, message: i18n.global.t('views.required.gender'), trigger: "change" }
    ],
    idCard: [
      { required: true, message: i18n.global.t('views.required.idCard'), trigger: "blur" }
    ],
    name: [
      { required: true, message: i18n.global.t('views.required.name'), trigger: "blur" }
    ],
    phone: [
      { required: true, message: i18n.global.t('views.required.phone'), trigger: "blur" }
    ],
  },
})

const { form, rules } = toRefs(data);

onMounted(() => {
  const archiveId = proxy.$route.params.id
  if (archiveId === null || archiveId === undefined) {
    isEdit.value = false;
    return
  }
  form.archiveId = archiveId
  getArchiveBasicByArchiveId(archiveId).then((res) => {
    if (res.data) {
      data.form = res.data

      lastPhone.value = form.phone
      lastAddress.value = form.address
    }
  })
})

function handleUpdateClick() {
  if (form.phone !== lastPhone.value || form.address !== lastAddress.value) {
    const archive = {
      id: form.archiveId,
      selfPhone: form.phone,
      address: form.address
    }
    updateArchive(archive).then((res) => {
      proxy.$message.success(res.msg)
    })
  }

  saveOrUpdateArchiveBasic(form.value).then((res) => {
    proxy.$message.success(res.msg)
  })
}

function handleCreateClick() {
  proxy.$refs["archiveBasicRef"].validate(valid => {
    if (valid) {
      const archiveVo = {
        archive: {
          name: form.value.name,
          gender: form.value.gender,
          idCard: form.value.idCard,
          birthday: form.value.birthday,
          selfPhone: form.value.phone,
          address: form.value.address
        },
        archiveBasic: form.value,
        archiveBasicDetail: props.otherInfoInstance.form.value
      }
      addArchiveDetail(archiveVo).then((res) => {
        proxy.$message.success(res.msg)
        if (res.code === 200) {
          emitter.emit(REFRESH_ARCHIVE_LIST)
          const obj = { path: "/health/archive" };
          proxy.$tab.closeOpenPage(obj);
        }
      })
    }
  })
}

defineExpose({
  handleUpdateClick,
  handleCreateClick,
})

</script>