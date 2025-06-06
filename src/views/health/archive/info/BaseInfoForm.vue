<template>
  <el-form :model="form" label-width="100px">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="姓名">
          <el-input v-model="form.name" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio label="男" />
            <el-radio label="女" />
            <el-radio label="未知" />
          </el-radio-group>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="身份证号">
          <el-input v-model="form.idCard" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="出生日期">
          <el-date-picker v-model="form.birth" type="date" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="本人电话">
          <el-input v-model="form.phone" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="会员卡号">
          <el-input v-model="form.cardNo" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="人群分类">
          <el-select v-model="form.group" placeholder="请选择">
            <el-option label="一般人群" value="一般人群" />
            <el-option label="高危人群" value="高危人群" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="血型">
          <el-select v-model="form.bloodType" placeholder="请选择">
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="AB" value="AB" />
            <el-option label="O" value="O" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="RH血型">
          <el-select v-model="form.rhType" placeholder="请选择">
            <el-option label="阳性" value="阳性" />
            <el-option label="阴性" value="阴性" />
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="身高">
          <el-input v-model="form.height" suffix="cm" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="体重">
          <el-input v-model="form.weight" suffix="kg" />
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="腰围">
          <el-input v-model="form.waist" suffix="cm" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form-item label="职业">
          <el-select v-model="form.job" placeholder="请选择">
            <el-option label="教师" value="教师" />
            <el-option label="工人" value="工人" />
            <el-option label="学生" value="学生" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="8">
        <el-form-item label="教育程度">
          <el-select v-model="form.education" placeholder="请选择">
            <el-option label="小学" value="小学" />
            <el-option label="中学" value="中学" />
            <el-option label="大学" value="大学" />
            <el-option label="研究生及以上" value="研究生及以上" />
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="疾病类型">
          <el-checkbox-group v-model="form.diseaseTypes">
            <el-checkbox label="高血压" />
            <el-checkbox label="高血糖" />
            <el-checkbox label="高血脂" />
            <el-checkbox label="脑卒中" />
            <el-checkbox label="冠心病" />
            <el-checkbox label="肥胖症" />
            <el-checkbox label="便秘/便溏" />
            <el-checkbox label="伴结节囊肿" />
            <el-checkbox label="冠状动脉介入" />
            <el-checkbox label="冠状动脉搭桥" />
            <el-checkbox label="肿瘤" />
            <el-checkbox label="其他疾病" />
          </el-checkbox-group>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="生活习惯">
          <el-checkbox-group v-model="form.habits">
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
          <el-checkbox-group v-model="form.healthNeeds">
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
        <el-form-item label="地址">
          <el-select v-model="form.province" placeholder="省份" style="width: 120px;">
            <el-option label="北京市" value="北京市" />
          </el-select>
          <el-select v-model="form.city" placeholder="城市" style="width: 120px; margin-left: 8px;">
            <el-option label="市辖区" value="市辖区" />
          </el-select>
          <el-select v-model="form.district" placeholder="区县" style="width: 120px; margin-left: 8px;">
            <el-option label="市辖区" value="市辖区" />
          </el-select>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="个人标签">
          <el-input v-model="form.tags" placeholder="输入标签" style="width: 300px;" />
        </el-form-item>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="详细地址">
          <el-input v-model="form.detailAddress" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { reactive } from 'vue';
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