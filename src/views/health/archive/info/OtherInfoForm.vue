<template>
  <el-form :model="form" label-width="100px">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="生活习惯">
          <el-checkbox-group v-model="form.habits" :disabled="!editable">
            <el-checkbox label="咖啡" />
            <el-checkbox label="吸烟" />
            <el-checkbox label="饮酒" />
            <el-checkbox label="熬夜" />
            <el-checkbox label="快餐" />
            <el-checkbox label="手机控" />
            <el-checkbox label="电脑控" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="健康需求">
          <el-checkbox-group v-model="form.healthNeeds" :disabled="!editable">
            <el-checkbox label="运动指导" />
            <el-checkbox label="亚健康调理" />
            <el-checkbox label="慢性病调理" />
            <el-checkbox label="康复" />
            <el-checkbox label="膳食营养指导" />
            <el-checkbox label="文化活动" />
            <el-checkbox label="健康指导" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="疾病需求">
          <el-checkbox-group v-model="form.diseaseNeeds" :disabled="!editable">
            <el-checkbox label="上门静点" />
            <el-checkbox label="家庭急救" />
            <el-checkbox label="用药指导" />
            <el-checkbox label="健康指标监测" />
            <el-checkbox label="针灸推拿" />
            <el-checkbox label="中药用药" />
            <el-checkbox label="民族医药" />
            <el-checkbox label="就医陪同" />
            <el-checkbox label="海棠湾301就诊" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="地址">
          <el-select v-model="form.province" placeholder="省份" style="width: 120px;" :disabled="!editable">
            <el-option label="北京市" value="北京市" />
          </el-select>
          <el-select v-model="form.city" placeholder="城市" style="width: 120px; margin-left: 8px;" :disabled="!editable">
            <el-option label="市辖区" value="市辖区" />
          </el-select>
          <el-select v-model="form.district" placeholder="区县" style="width: 120px; margin-left: 8px;" :disabled="!editable">
            <el-option label="市辖区" value="市辖区" />
          </el-select>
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