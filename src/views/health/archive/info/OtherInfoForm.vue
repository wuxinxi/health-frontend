<template>
  <el-form :model="form" label-width="100px">
    <h4>健康状况</h4>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="健康症状">
          <el-checkbox-group v-model="form.symptoms" :disabled="!editable">
            <el-checkbox label="失眠" />
            <el-checkbox label="乏力" />
            <el-checkbox label="多尿" />
            <el-checkbox label="体重下降" />
            <el-checkbox label="手脚发凉" />
            <el-checkbox label="手足发麻" />
            <el-checkbox label="皮肤瘙痒" />
            <el-checkbox label="打鼾" />
            <el-checkbox label="便秘" />
            <el-checkbox label="大便不成形" />
            <el-checkbox label="心慌心跳" />
            <el-checkbox label="头痛头晕" />
            <el-checkbox label="肩周炎" />
            <el-checkbox label="颈椎病" />
            <el-checkbox label="关节弹响" />
            <el-checkbox label="骨质增生" />
            <el-checkbox label="记忆力下降" />
            <el-checkbox label="视力模糊" />
            <el-checkbox label="咽炎" />
            <el-checkbox label="妇科炎症" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="用药史">
          <el-checkbox-group v-model="form.medicationHistory" :disabled="!editable">
            <el-checkbox label="无" />
            <el-checkbox label="降压药" />
            <el-checkbox label="降糖药" />
            <el-checkbox label="降脂药" />
            <el-checkbox label="抗心律失常药" />
            <el-checkbox label="抗抑郁药" />
            <el-checkbox label="避孕药" />
            <el-checkbox label="镇静药或安眠药" />
            <el-checkbox label="通便药" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="药物过敏史">
          <el-checkbox-group v-model="form.drugAllergy" :disabled="!editable">
            <el-checkbox label="无" />
            <el-checkbox label="青霉素" />
            <el-checkbox label="磺胺" />
            <el-checkbox label="链霉素" />
            <el-checkbox label="头孢类" />
            <el-checkbox label="其他" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="物品过敏史">
          <el-checkbox-group v-model="form.itemAllergy" :disabled="!editable">
            <el-checkbox label="无" />
            <el-checkbox label="鸡蛋" />
            <el-checkbox label="牛奶" />
            <el-checkbox label="海鲜" />
            <el-checkbox label="花粉" />
            <el-checkbox label="粉尘" />
            <el-checkbox label="其他" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="暴露史">
          <el-checkbox-group v-model="form.exposure" :disabled="!editable">
            <el-checkbox label="无" />
            <el-checkbox label="化学品" />
            <el-checkbox label="毒物" />
            <el-checkbox label="射线" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="遗传病史">
          <el-checkbox-group v-model="form.geneticHistory" :disabled="!editable">
            <el-checkbox label="无" />
            <el-checkbox label="高血压" />
            <el-checkbox label="糖尿病" />
            <el-checkbox label="心脑血管病" />
            <el-checkbox label="骨质疏松" />
            <el-checkbox label="恶性肿瘤" />
            <el-checkbox label="精神疾病" />
            <el-checkbox label="其他" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { defineProps, reactive } from 'vue';
const props = defineProps({
  editable: Boolean
})
const form = reactive({
  habits: [],
  healthNeeds: [],
  diseaseNeeds: [],
  province: '北京市',
  city: '市辖区',
  district: '市辖区',
  tags: '',
  detailAddress: '原来如此厚颜无耻',
  symptoms: [],
  medicationHistory: [],
  drugAllergy: [],
  itemAllergy: [],
  exposure: [],
  geneticHistory: [],
})
</script> 