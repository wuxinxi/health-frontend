<template>
  <div class="app-container">
    <el-row :gutter="20">
      <!-- 左侧信息栏 -->
      <el-col :span="6">
        <el-card class="box-card">
          <div class="user-info text-center">
            <UserAvatar :src="userInfo.avatar" />
            <div class="mt-2">
              <div class="text-xl">{{ userInfo.name }}</div>
              <div class="text-gray-500">{{ userInfo.age }}岁 {{ userInfo.gender }}</div>
            </div>
          </div>
          <el-divider />
          <el-descriptions :column="1" border>
            <el-descriptions-item label="身份证号">{{ userInfo.idCard }}</el-descriptions-item>
            <el-descriptions-item label="手机号码">{{ userInfo.phone }}</el-descriptions-item>
            <el-descriptions-item label="会员卡号">{{ userInfo.membershipId }}</el-descriptions-item>
            <el-descriptions-item label="建档时间">{{ userInfo.createTime }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- 右侧内容区 -->
      <el-col :span="18">
        <!-- 基本信息 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>基本信息</span>
              <el-button link type="primary" @click="toggleEdit">{{ isEditing ? '保存' : '编辑' }}</el-button>
            </div>
          </template>
          <el-form ref="basicInfoRef" :model="basicInfo" :rules="basicInfoRules" label-width="120px">
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="姓名" prop="name">
                  <el-input v-model="basicInfo.name" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="性别" prop="gender">
                  <el-select v-model="basicInfo.gender" :disabled="!isEditing" placeholder="请选择性别">
                    <el-option label="男" value="1" />
                    <el-option label="女" value="2" />
                    <el-option label="未知" value="0" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="出生日期" prop="birthDate">
                  <el-date-picker
                    v-model="basicInfo.birthDate"
                    type="date"
                    :disabled="!isEditing"
                    placeholder="选择日期"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="血型" prop="bloodType">
                  <el-select v-model="basicInfo.bloodType" :disabled="!isEditing" placeholder="请选择血型">
                    <el-option label="请选择" value="" />
                    <el-option v-for="item in bloodTypes" :key="item" :label="item" :value="item" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="身高(cm)" prop="height">
                  <el-input-number v-model="basicInfo.height" :disabled="!isEditing" :min="0" :max="300" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="体重(kg)" prop="weight">
                  <el-input-number v-model="basicInfo.weight" :disabled="!isEditing" :min="0" :max="500" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>

        <!-- 生活习惯 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>生活习惯</span>
              <el-button link type="primary" @click="toggleLifestyleEdit">{{ isLifestyleEditing ? '保存' : '编辑' }}</el-button>
            </div>
          </template>
          <el-form ref="lifestyleRef" :model="lifestyle" :rules="lifestyleRules" label-width="120px">
            <el-row :gutter="24">
              <el-col :span="24">
                <el-form-item label="生活习惯" prop="habits">
                  <el-checkbox-group v-model="lifestyle.habits" :disabled="!isLifestyleEditing">
                    <el-checkbox label="smoking">吸烟</el-checkbox>
                    <el-checkbox label="drinking">饮酒</el-checkbox>
                    <el-checkbox label="staying_up">熬夜</el-checkbox>
                    <el-checkbox label="exercise">运动</el-checkbox>
                    <el-checkbox label="tea">饮茶</el-checkbox>
                    <el-checkbox label="coffee">手机控</el-checkbox>
                    <el-checkbox label="computer">电脑控</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="健康需求" prop="healthNeeds">
                  <el-checkbox-group v-model="lifestyle.healthNeeds" :disabled="!isLifestyleEditing">
                    <el-checkbox label="exercise_guide">运动指导</el-checkbox>
                    <el-checkbox label="health_management">正健康调理</el-checkbox>
                    <el-checkbox label="sex_health">慢性病调理</el-checkbox>
                    <el-checkbox label="rehabilitation">康复</el-checkbox>
                    <el-checkbox label="nutrition">膳食营养指导</el-checkbox>
                    <el-checkbox label="culture">文化活动</el-checkbox>
                    <el-checkbox label="health_guide">健康指导</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="疾病需求" prop="medicalNeeds">
                  <el-checkbox-group v-model="lifestyle.medicalNeeds" :disabled="!isLifestyleEditing">
                    <el-checkbox label="clinic">上门诊点</el-checkbox>
                    <el-checkbox label="family_doctor">家庭医生</el-checkbox>
                    <el-checkbox label="medicine_guide">用药指导</el-checkbox>
                    <el-checkbox label="health_monitor">健康指标监测</el-checkbox>
                    <el-checkbox label="tcm">中药用药</el-checkbox>
                    <el-checkbox label="folk_medicine">民族医药</el-checkbox>
                    <el-checkbox label="western_medicine">西医诊疗</el-checkbox>
                    <el-checkbox label="marine_therapy">海零301疗法</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>

        <!-- 既往史 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>既往史</span>
              <el-button link type="primary" @click="toggleMedicalHistoryEdit">
                {{ isMedicalHistoryEditing ? '保存' : '编辑' }}
              </el-button>
            </div>
          </template>
          <el-form ref="medicalHistoryRef" :model="medicalHistory" label-width="120px">
            <el-row :gutter="24">
              <el-col :span="24">
                <el-form-item label="疾病史">
                  <el-checkbox-group v-model="medicalHistory.diseases" :disabled="!isMedicalHistoryEditing">
                    <el-checkbox label="none">无</el-checkbox>
                    <el-checkbox label="hypertension">高血压</el-checkbox>
                    <el-checkbox label="diabetes">糖尿病</el-checkbox>
                    <el-checkbox label="heart">冠心病</el-checkbox>
                    <el-checkbox label="chronic_disease">慢性病</el-checkbox>
                    <el-checkbox label="tumor">恶性肿瘤</el-checkbox>
                    <el-checkbox label="stroke">脑中风</el-checkbox>
                    <el-checkbox label="mental">重性精神疾病</el-checkbox>
                    <el-checkbox label="other">其他疾病</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>

        <!-- 家族史 -->
        <el-card>
          <template #header>
            <div class="card-header">
              <span>家族史</span>
              <el-button link type="primary" @click="toggleFamilyHistoryEdit">
                {{ isFamilyHistoryEditing ? '保存' : '编辑' }}
              </el-button>
            </div>
          </template>
          <el-form ref="familyHistoryRef" :model="familyHistory" label-width="120px">
            <el-row :gutter="24">
              <el-col :span="24" v-for="(member, index) in familyMembers" :key="index">
                <el-form-item :label="member.label">
                  <el-checkbox-group 
                    v-model="familyHistory[member.key]" 
                    :disabled="!isFamilyHistoryEditing"
                  >
                    <el-checkbox label="none">无</el-checkbox>
                    <el-checkbox label="hypertension">高血压</el-checkbox>
                    <el-checkbox label="diabetes">糖尿病</el-checkbox>
                    <el-checkbox label="heart">冠心病</el-checkbox>
                    <el-checkbox label="chronic_disease">慢性病</el-checkbox>
                    <el-checkbox label="tumor">恶性肿瘤</el-checkbox>
                    <el-checkbox label="stroke">脑中风</el-checkbox>
                    <el-checkbox label="mental">重性精神疾病</el-checkbox>
                    <el-checkbox label="other">其他疾病</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Detail">
import { ref, reactive, getCurrentInstance, onMounted } from 'vue'
import { calculateAge, desensitizePhoneNumber } from '@/utils'
import UserAvatar from '@/components/UserAvatar'
import { getDetailByArchiveId } from '@/api/health/archive_detail'

const { proxy } = getCurrentInstance()
const { sys_user_sex } = proxy.useDict('sys_user_sex')

// 血型选项
const bloodTypes = ['A型', 'B型', 'O型', 'AB型', '其他']

// 家族成员配置
const familyMembers = [
  { label: '父亲', key: 'father' },
  { label: '母亲', key: 'mother' },
  { label: '兄弟姐妹', key: 'siblings' },
  { label: '子女', key: 'children' }
]

// 编辑状态
const isEditing = ref(false)
const isLifestyleEditing = ref(false)
const isMedicalHistoryEditing = ref(false)
const isFamilyHistoryEditing = ref(false)

// 表单引用
const basicInfoRef = ref()
const lifestyleRef = ref()
const medicalHistoryRef = ref()
const familyHistoryRef = ref()

// 用户基本信息
const userInfo = reactive({
  avatar: '',
  name: '',
  age: 0,
  gender: '',
  idCard: '',
  phone: '',
  membershipId: '',
  createTime: ''
})

// 基本信息
const basicInfo = reactive({
  name: '',
  gender: '',
  birthDate: '',
  bloodType: '',
  height: null,
  weight: null
})

// 生活习惯
const lifestyle = reactive({
  habits: [],
  healthNeeds: [],
  medicalNeeds: []
})

// 既往史
const medicalHistory = reactive({
  diseases: []
})

// 家族史
const familyHistory = reactive({
  father: [],
  mother: [],
  siblings: [],
  children: []
})

// 表单验证规则
const basicInfoRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  birthDate: [{ required: true, message: '请选择出生日期', trigger: 'change' }]
}

const lifestyleRules = {
  // 可以根据需要添加验证规则
}

// 编辑切换处理函数
const toggleEdit = () => {
  if (isEditing.value) {
    basicInfoRef.value.validate((valid) => {
      if (valid) {
        // TODO: 调用保存API
        proxy.$modal.msgSuccess('保存成功')
        isEditing.value = false
      }
    })
  } else {
    isEditing.value = true
  }
}

const toggleLifestyleEdit = () => {
  if (isLifestyleEditing.value) {
    // TODO: 调用保存API
    proxy.$modal.msgSuccess('保存成功')
  }
  isLifestyleEditing.value = !isLifestyleEditing.value
}

const toggleMedicalHistoryEdit = () => {
  if (isMedicalHistoryEditing.value) {
    // TODO: 调用保存API
    proxy.$modal.msgSuccess('保存成功')
  }
  isMedicalHistoryEditing.value = !isMedicalHistoryEditing.value
}

const toggleFamilyHistoryEdit = () => {
  if (isFamilyHistoryEditing.value) {
    // TODO: 调用保存API
    proxy.$modal.msgSuccess('保存成功')
  }
  isFamilyHistoryEditing.value = !isFamilyHistoryEditing.value
}

onMounted(() => {
  const archiveMeta = history.state
  const archiveId = archiveMeta.id
  const genderLabel = sys_user_sex.value.find(item => item.value === archiveMeta.gender+"")?.label || '未知'
  
  // 设置用户信息
  userInfo.name = archiveMeta.name
  userInfo.gender = genderLabel
  userInfo.age = calculateAge(archiveMeta.birthday)
  userInfo.createTime = archiveMeta.createTime
  userInfo.phone = desensitizePhoneNumber(archiveMeta.selfPhone)
  userInfo.idCard = archiveMeta.idCard
  
  // 设置基本信息
  basicInfo.name = archiveMeta.name
  basicInfo.gender = archiveMeta.gender+""
  basicInfo.birthDate = archiveMeta.birthday

  // 获取详细信息
  getArchiveDetail(archiveId)
})

// 获取档案详情
function getArchiveDetail(archiveId) {
  getDetailByArchiveId(archiveId).then(response => {
    const detail = response.data
    userInfo.avatar = detail.avatar
    basicInfo.height = detail.height
    basicInfo.weight = detail.weight
    basicInfo.bloodType = detail.bloodType
    
    // TODO: 设置其他详细信息
    lifestyle.habits = detail.habits || []
    lifestyle.healthNeeds = detail.healthNeeds || []
    lifestyle.medicalNeeds = detail.medicalNeeds || []
    medicalHistory.diseases = detail.diseases || []
    Object.assign(familyHistory, detail.familyHistory || {})
  })
}
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.box-card {
  margin-bottom: 20px;
}

.user-info {
  padding: 20px 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-center {
  text-align: center;
}

.mt-2 {
  margin-top: 8px;
}

.mb-4 {
  margin-bottom: 16px;
}

.text-xl {
  font-size: 1.25rem;
  font-weight: 500;
}

.text-gray-500 {
  color: #6b7280;
}

:deep(.el-checkbox-group) {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

:deep(.el-form-item__content) {
  flex-wrap: wrap;
}
</style>