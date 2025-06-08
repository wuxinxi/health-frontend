<template>
  <el-form :model="form" label-width="100px">
    <h4>健康状况</h4>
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
            <el-checkbox v-for="item in medicationHistoryList()" :key="item.value" :label="item.label"  :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.drugAllergy.drugAllergy')">
          <el-checkbox-group v-model="form.drugAllergy">
            <el-checkbox v-for="item in drugAllergyList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.itemAllergy.itemAllergy')">
          <el-checkbox-group v-model="form.itemAllergy">
            <el-checkbox v-for="item in itemAllergyList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.exposure.exposure')">
          <el-checkbox-group v-model="form.exposure">
            <el-checkbox v-for="item in exposureList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.geneticHistory.geneticHistory')">
          <el-checkbox-group v-model="form.geneticHistory">
            <el-checkbox v-for="item in geneticHistoryList()" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.diseases.pastmMedicalHistory') }}</h4>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.diseases')">
          <el-checkbox-group v-model="form.diseasesList">
            <el-checkbox v-for="item in diseasesList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.surgeries.surgeries')">
          <el-checkbox-group v-model="form.surgeriesList">
            <el-checkbox v-for="item in surgeriesList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.diseases.familyMedicalHistory') }}</h4>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.father')">
          <el-checkbox-group v-model="form.fatherDiseasesList">
            <el-checkbox v-for="item in diseasesList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="0">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.mather')">
          <el-checkbox-group v-model="form.matherDiseasesList">
            <el-checkbox v-for="item in diseasesList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="0">
      <el-col :span="20">
        <el-form-item :label="$t('user.diseases.brothersAndSisters')">
          <el-checkbox-group v-model="form.brothersAndSistersList">
            <el-checkbox v-for="item in diseasesList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="0">
      <el-col :span="24">
        <el-form-item :label="$t('user.diseases.children')">
          <el-checkbox-group v-model="form.childrenList">
            <el-checkbox v-for="item in diseasesList()" :key="item.value" :label="item.label" :value="item.value"/>
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.pse.pse') }}</h4>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.pse.sportFrequency.sportFrequency')">
          <el-select v-model="form.sportFrequency" :placeholder="$t('views.pleaseSelect')">
          <el-option v-for="item in sportFrequencyList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.pse.sportTimePerSession.sportTimePerSession')">
          <el-select v-model="form.sportTimePerSession" :placeholder="$t('views.pleaseSelect')">
          <el-option v-for="item in sportTimePerSessionList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.pse.sportType.sportType')">
          <el-select v-model="form.sportType" :placeholder="$t('views.pleaseSelect')">
          <el-option v-for="item in sportTypeList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.drinkingSituation.drinkingSituation') }}</h4>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.drinkingSituation.drinkingFrequency')">
          <el-select v-model="form.drinkingFrequency" :placeholder="$t('views.pleaseSelect')">
          <el-option v-for="item in timesList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.drinkingSituation.drinkingAge')">
          <el-input v-model="form.drinkingAge" type="number" />
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.smokingSituation.smokingSituation') }}</h4>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.smokingSituation.smokingFrequency')">
          <el-select v-model="form.smokingFrequency" :placeholder="$t('views.pleaseSelect')">
          <el-option v-for="item in timesList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.smokingSituation.smokingAge')">
          <el-input v-model="form.smokingAge" type="number" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item :label="$t('user.smokingSituation.passive')">
          <el-select v-model="form.smokingPassive" :placeholder="$t('views.pleaseSelect')">
          <el-option v-for="item in timesList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
    </el-row>

    <h4>{{ $t('user.eatingHabit.eatingHabit') }}</h4>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item :label="$t('user.eatingHabit.eatingHabit')">
          <el-select v-model="form.eatingHabit" :placeholder="$t('views.pleaseSelect')">
          <el-option v-for="item in eatingHabitList()" :key="item.value" :label="item.label" :value="item.value"/>
        </el-select>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { defineProps, reactive } from 'vue';
import { diseasesList, drugAllergyList, eatingHabitList, exposureList, geneticHistoryList, itemAllergyList, medicationHistoryList, sportFrequencyList, sportTimePerSessionList, sportTypeList, surgeriesList, symptomsList, timesList } from './string/info_string';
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
  diseasesList:[],
  surgeriesList:[],
  fatherDiseasesList:[],
  matherDiseasesList:['4','5'],
  brothersAndSistersList:['2','3'],
  childrenList:['1','3'],
  sportFrequency:'3',
  sportTimePerSession: "",
  sportType: "",
  drinkingFrequency: "",
  drinkingAge: "",
  smokingFrequency: "",
  smokingAge: "",
  smokingPassive: "",
  eatingHabit: "",

})
</script> 