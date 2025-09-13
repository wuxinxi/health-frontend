<template>
  <el-form :model="form" label-width="100px">
    <h4>{{ $t('index.healthStatus') }}</h4>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.symptoms.symptoms')">
          <el-checkbox-group v-model="form.symptoms">
            <el-checkbox v-for="item in symptomsList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.medicationHistory.medicationHistory')">
          <el-checkbox-group v-model="form.medicationHistory">
            <el-checkbox 
              v-for="item in medicationHistoryList()" 
              :key="item.value" 
              :label="item.label"  
              :value="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.medicationHistory, item.value, '1')" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.drugAllergy.drugAllergy')">
          <el-checkbox-group v-model="form.drugAllergy">
            <el-checkbox 
              v-for="item in drugAllergyList()" 
              :key="item.value" 
              :label="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.drugAllergy, item.value, '1')" >{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.itemAllergy.itemAllergy')">
          <el-checkbox-group v-model="form.itemAllergy">
            <el-checkbox 
              v-for="item in itemAllergyList()" 
              :key="item.value" 
              :label="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.itemAllergy, item.value, '1')">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.exposure.exposure')">
          <el-checkbox-group v-model="form.exposure">
            <el-checkbox 
              v-for="item in exposureList()" 
              :key="item.value" 
              :label="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.exposure, item.value, '1')">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.geneticHistory.geneticHistory')">
          <el-checkbox-group v-model="form.geneticHistory">
            <el-checkbox 
              v-for="item in geneticHistoryList()" 
              :key="item.value" 
              :label="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.geneticHistory, item.value, '1')">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.diseases.pastmMedicalHistory') }}</h4>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.diseases')">
          <el-checkbox-group v-model="form.diseasesList">
            <el-checkbox 
              v-for="item in diseasesList()" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.diseasesList, item.value, '1')"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.surgeries.surgeries')">
          <el-checkbox-group v-model="form.surgeriesList">
            <el-checkbox 
              v-for="item in surgeriesList()" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.surgeriesList, item.value, '1')"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.diseases.familyMedicalHistory') }}</h4>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.father')">
          <el-checkbox-group v-model="form.fatherDiseasesList">
            <el-checkbox
               v-for="item in diseasesList()" 
               :key="item.value" 
               :label="item.label" 
               :value="item.value"
               :disabled="isMutuallyExclusiveDisabled(form.fatherDiseasesList, item.value, '1')"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="0">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.mather')">
          <el-checkbox-group v-model="form.matherDiseasesList">
            <el-checkbox 
              v-for="item in diseasesList()" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.matherDiseasesList, item.value, '1')"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="0">
      <el-col :span="20">
        <el-form-item :label="$t('user.diseases.brothersAndSisters')">
          <el-checkbox-group v-model="form.brothersAndSistersList">
            <el-checkbox 
              v-for="item in diseasesList()" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.brothersAndSistersList, item.value, '1')"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="0">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.children')">
          <el-checkbox-group v-model="form.childrenList">
            <el-checkbox 
              v-for="item in diseasesList()" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
              :disabled="isMutuallyExclusiveDisabled(form.childrenList, item.value, '1')"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.pse.pse') }}</h4>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.pse.sportFrequency.sportFrequency')">
          <el-select v-model="form.sportFrequency" :placeholder="$t('user.pse.sportFrequency.placeholderSportFrequency')">
          <el-option v-for="item in sportFrequencyList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.pse.sportTimePerSession.sportTimePerSession')">
          <el-select v-model="form.sportTimePerSession" :placeholder="$t('user.pse.sportTimePerSession.placeholderSportTimePerSession')">
          <el-option v-for="item in sportTimePerSessionList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.pse.sportType.sportType')">
          <el-select v-model="form.sportType" :placeholder="$t('user.pse.sportType.placeholderSportType')">
          <el-option v-for="item in sportTypeList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.drinkingSituation.drinkingSituation') }}</h4>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.drinkingSituation.drinkingFrequency')">
          <el-select v-model="form.drinkingFrequency" :placeholder="$t('user.drinkingSituation.placeholderDrinkingFrequency')">
          <el-option v-for="item in timesList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.drinkingSituation.drinkingAge')">
          <el-input v-model="form.drinkingAge" type="number" :placeholder="$t('user.drinkingSituation.placeholderDrinkingAge')" />
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.smokingSituation.smokingSituation') }}</h4>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.smokingSituation.smokingFrequency')">
          <el-select v-model="form.smokingFrequency" :placeholder="$t('user.smokingSituation.placeholderSmokingFrequency')">
          <el-option v-for="item in timesList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.smokingSituation.smokingAge')">
          <el-input v-model="form.smokingAge" type="number" :placeholder="$t('user.smokingSituation.placeholderSmokingAge')" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.smokingSituation.passive')">
          <el-select v-model="form.smokingPassive" :placeholder="$t('user.smokingSituation.placeholderPassive')">
          <el-option v-for="item in timesList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.eatingHabit.eatingHabit') }}</h4>
    <el-row :gutter="0">
      <el-col :span="24">
        <el-form-item :label="$t('user.eatingHabit.eatingHabit2')">
          <el-checkbox-group v-model="form.eatingHabit">
            <el-checkbox 
              v-for="item in eatingHabitList()" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { getArchiveBasicDetailByArchiveId, saveOrUpdateArchiveBasicDetail } from '@/api/health/archive_info';
import { reactive } from 'vue';
import { diseasesList, drugAllergyList, eatingHabitList, exposureList, geneticHistoryList, itemAllergyList, medicationHistoryList, sportFrequencyList, sportTimePerSessionList, sportTypeList, surgeriesList, symptomsList, timesList } from './string/info_string';
const { proxy } = getCurrentInstance()

const isEdit = ref(true)

const form = reactive({
  symptoms: [],
  medicationHistory: [],
  drugAllergy: [],
  itemAllergy: [],
  exposure: [],
  geneticHistory: [],
  diseasesList:[],
  surgeriesList:[],
  fatherDiseasesList:[],
  matherDiseasesList:[],
  brothersAndSistersList:[],
  childrenList:[],
  sportFrequency:'',
  sportTimePerSession: "",
  sportType: "",
  drinkingFrequency: "",
  drinkingAge: "",
  smokingFrequency: "",
  smokingAge: "",
  smokingPassive: "",
  eatingHabit: [],

})

/**
 * 通用互斥禁用判断
 * @param {Array} checkedList 当前checkbox group的v-model数组
 * @param {String} value 当前checkbox的value
 * @param {String} noneValue “无”选项的value（如'1'）
 * @returns {Boolean} 是否禁用
 */
 function isMutuallyExclusiveDisabled(checkedList, value, noneValue = '1') {
  if (checkedList.includes(noneValue)) {
    // 选了“无”，其他都禁用
    return value !== noneValue;
  } else if (checkedList.length > 0) {
    // 选了其他，“无”禁用
    return value === noneValue;
  }
  // 默认都可选
  return false;
}


onMounted(() => {
  const archiveId = proxy.$route.params.id
  if (archiveId === null || archiveId === undefined) {
    isEdit.value = false
    return
  }
  form.archiveId = archiveId
  getArchiveBasicDetailByArchiveId(archiveId).then((res) => {
    if(res.data) {
      Object.assign(form, res.data)
    }
  })
})

function handleSaveOrUpdateClick() {
  saveOrUpdateArchiveBasicDetail(form).then((res) => {
    proxy.$message.success(res.msg)
  })
}

function handleSaveDetailInfoClick(archiveId) {
  form.archiveId = archiveId
  handleSaveOrUpdateClick()
}

defineExpose({
  handleSaveOrUpdateClick,
  form
})

</script> 