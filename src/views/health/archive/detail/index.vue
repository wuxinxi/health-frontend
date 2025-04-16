<template>
  <div class="app-container">
    <!-- 左侧个人信息卡片 -->
    <el-row :gutter="20">
      <el-col :span="6" :xs="24">
        <el-card class="box-card">
          <div class="user-info text-center">
            <UserAvatar :src="userInfo.avatar" />
            <div class="mt-2">
              <div class="text-xl">{{ userInfo.name }}</div>
              <div class="text-gray-500">{{ userInfo.age }}岁 {{ userInfo.gender }}</div>
            </div>
          </div>
          <div class="mt-4">
            <el-descriptions :column="1">
              <el-descriptions-item label="账号ID">{{ userInfo.uid }}</el-descriptions-item>
              <el-descriptions-item label="注册时间">{{ userInfo.registerTime }}</el-descriptions-item>
              <el-descriptions-item label="最近更新">{{ userInfo.lastUpdate }}</el-descriptions-item>
              <el-descriptions-item label="数据完整度">
                <el-progress :percentage="userInfo.dataCompleteness" />
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧内容区域 -->
      <el-col :span="18" :xs="24">
        <!-- 基本信息卡片 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>基本信息</span>
              <el-button link type="primary" @click="toggleEdit">{{ isEditing ? '保存' : '编辑' }}</el-button>
            </div>
          </template>
          <el-form :model="basicInfo" :rules="basicInfoRules" ref="basicInfoRef" label-width="120px" class="basic-info-form">
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="姓名" prop="name">
                  <el-input v-model="basicInfo.name" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="性别" prop="gender">
                  <el-input v-model="basicInfo.gender" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="出生日期" prop="birthDate">
                  <el-input v-model="basicInfo.birthDate" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="手机号码" prop="phone">
                  <el-input v-model="basicInfo.phone" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="身高(cm)" prop="height">
                  <el-input v-model="basicInfo.height" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="体重(kg)" prop="weight">
                  <el-input v-model="basicInfo.weight" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="BMI" prop="bmi">
                  <el-input v-model="basicInfo.bmi" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="血型" prop="bloodType">
                  <el-input v-model="basicInfo.bloodType" :disabled="!isEditing" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>

        <!-- 健康标签卡片 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>健康标签</span>
              <div class="auto-label">自动生成</div>
            </div>
          </template>
          <div class="health-tags">
            <el-tag
              v-for="tag in healthTags"
              :key="tag.name"
              :type="tag.type"
              class="mx-1 mb-2"
              effect="light"
            >
              {{ tag.name }}
            </el-tag>
          </div>
          <div class="text-gray-400 mt-2 text-sm">
            标签基于您的健康数据自动生成，如有变化会实时更新。
          </div>
        </el-card>

        <!-- 病史记录卡片 -->
        <el-card>
          <template #header>
            <div class="card-header">
              <span>病史记录</span>
              <el-button link type="primary" @click="addMedicalRecord">添加记录</el-button>
            </div>
          </template>
          <el-table :data="medicalRecords" style="width: 100%">
            <el-table-column prop="date" label="时间" width="180" />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="row.tagType">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="hospital" label="就医机构" width="180" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="viewRecord(row)">查看</el-button>
                <el-button link type="danger" @click="deleteRecord(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加病史记录弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="添加病史记录"
      width="500px"
      append-to-body
    >
      <el-form
        ref="recordFormRef"
        :model="recordForm"
        :rules="recordRules"
        label-width="80px"
      >
        <el-form-item label="就医时间" prop="date">
          <el-date-picker
            v-model="recordForm.date"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="记录类型" prop="type">
          <el-select v-model="recordForm.type" placeholder="请选择记录类型" style="width: 100%">
            <el-option
              v-for="item in recordTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
              <el-tag :type="item.type" size="small">{{ item.label }}</el-tag>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="recordForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入详细描述"
          />
        </el-form-item>
        <el-form-item label="就医机构" prop="hospital">
          <el-input v-model="recordForm.hospital" placeholder="请输入就医机构名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelRecord">取 消</el-button>
          <el-button type="primary" @click="submitRecord">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Detail">
import { calculateAge, desensitizePhoneNumber } from '@/utils'
import { ref, reactive, getCurrentInstance , onMounted} from 'vue'
import UserAvatar from '@/components/UserAvatar'
import { getDetailByArchiveId } from '@/api/health/archive_detail'

const { proxy } = getCurrentInstance();
const { sys_user_sex } = proxy.useDict('sys_user_sex');

onMounted(() => {
  const archiveMeta = history.state
  const archiveId = archiveMeta.id
  const genderLabel = sys_user_sex.value.find(item => item.value === archiveMeta.gender+"")?.label || '未知'
  userInfo.name = archiveMeta.name
  userInfo.gender = genderLabel
  userInfo.age = calculateAge(archiveMeta.birthday)
  userInfo.registerTime = archiveMeta.createTime
  basicInfo.name = archiveMeta.name
  basicInfo.gender = genderLabel
  basicInfo.birthDate = archiveMeta.birthday
  basicInfo.phone = desensitizePhoneNumber(archiveMeta.selfPhone)

  getArchiveDetail(archiveId)
})


// 用户基本信息
const userInfo = reactive({
  avatar: '',
  name: '张三',
  age: 0,
  gender: '男性',
  uid: 'UID12345678',
  registerTime: '2023-01-15',
  lastUpdate: '今天 08:30',
  dataCompleteness: 80
})

// 基本信息数据
const basicInfo = reactive({
  name: '',
  gender: '',
  birthDate: '',
  phone: '',
  height: null,
  weight: null,
  bmi: '',
  bloodType: ''
})

// 健康标签数据
const healthTags = ref([
  { name: '高血压风险', type: 'danger' },
  { name: '尿酸偏高', type: 'warning' },
  { name: '心率正常', type: 'success' },
  { name: '睡眠质量差', type: 'warning' },
  { name: '缺乏运动', type: 'warning' }
])

// 病史记录数据
const medicalRecords = ref([
  {
    date: '2020-03-15',
    type: '手术',
    tagType: 'danger',
    description: '阑尾切除术',
    hospital: '北京协和医院'
  },
  {
    date: '2018-07-22',
    type: '过敏',
    tagType: 'warning',
    description: '青霉素过敏',
    hospital: '上海第一人民医院'
  },
  {
    date: '2015-11-05',
    type: '慢性病',
    tagType: 'info',
    description: '轻度高血压',
    hospital: '广州市第三医院'
  }
])

// 获取档案详情信息
function getArchiveDetail(archiveId){
  getDetailByArchiveId(archiveId).then(response => {
    const detail = response.data
    userInfo.avatar  = detail.avatar
    basicInfo.height = detail.height
    basicInfo.weight = detail.weight
    basicInfo.bloodType = detail.bloodType
    // 计算BMI
    const height = detail.height / 100; // 身高转换为米
    const weight = detail.weight;
    const bmi = (weight / (height * height)).toFixed(1);
    basicInfo.bmi = bmi
  })
}

// 查看病史记录详情`
const viewRecord = (record) => {
  console.log('查看记录:', record)
}

// 删除病史记录
const deleteRecord = (record) => {
  console.log('删除记录:', record)
}

// 添加病史记录表单数据
const recordForm = reactive({
  date: '',
  type: '',
  description: '',
  hospital: ''
})

// 表单验证规则
const recordRules = {
  date: [{ required: true, message: '请选择就医时间', trigger: 'change' }],
  type: [{ required: true, message: '请选择记录类型', trigger: 'change' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
  hospital: [{ required: true, message: '请输入就医机构', trigger: 'blur' }]
}

// 记录类型选项
const recordTypes = [
  { value: '手术', label: '手术', type: 'danger' },
  { value: '过敏', label: '过敏', type: 'warning' },
  { value: '慢性病', label: '慢性病', type: 'info' },
  { value: '体检', label: '体检', type: 'success' },
  { value: '其他', label: '其他', type: 'primary' }
]

// 弹窗显示状态
const dialogVisible = ref(false)
const recordFormRef = ref()

// 添加病史记录
const addMedicalRecord = () => {
  dialogVisible.value = true
}

// 提交表单
const submitRecord = () => {
  recordFormRef.value.validate((valid) => {
    if (valid) {
      // 这里添加提交逻辑
      const newRecord = {
        ...recordForm,
        tagType: recordTypes.find(t => t.value === recordForm.type)?.type || 'info'
      }
      medicalRecords.value.unshift(newRecord)
      dialogVisible.value = false
      // 重置表单
      recordFormRef.value.resetFields()
    }
  })
}

// 取消添加
const cancelRecord = () => {
  dialogVisible.value = false
  recordFormRef.value.resetFields()
}

// 在script setup部分添加
const isEditing = ref(false);
const basicInfoRef = ref();

// 表单验证规则
const basicInfoRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请输入性别', trigger: 'blur' }],
  birthDate: [{ required: true, message: '请输入出生日期', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号码', trigger: 'blur' }],
  height: [{ required: true, message: '请输入身高', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入体重', trigger: 'blur' }],
  bloodType: [{ required: true, message: '请输入血型', trigger: 'blur' }]
};

// 切换编辑状态
const toggleEdit = () => {
  if (isEditing.value) {
    basicInfoRef.value.validate((valid) => {
      if (valid) {
        // 这里可以添加保存到后端的逻辑
        proxy.$modal.msgSuccess('保存成功');
        isEditing.value = false;
      }
    });
  } else {
    isEditing.value = true;
  }
};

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

.auto-label {
  font-size: 12px;
  color: #909399;
  background: #f0f2f5;
  padding: 2px 6px;
  border-radius: 4px;
}

.health-tags {
  margin-bottom: 10px;
}

.text-center {
  text-align: center;
}

.mt-2 {
  margin-top: 8px;
}

.mt-4 {
  margin-top: 16px;
}

.mb-4 {
  margin-bottom: 16px;
}

.mx-1 {
  margin: 0 4px;
}

.mb-2 {
  margin-bottom: 8px;
}

.text-xl {
  font-size: 1.25rem;
  font-weight: 500;
}

.text-gray-500 {
  color: #6b7280;
}

.text-gray-400 {
  color: #9ca3af;
}

.text-sm {
  font-size: 0.875rem;
}

.basic-info-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

.basic-info-form :deep(.el-form-item__content) {
  color: #303133;
  line-height: 32px;
}

.basic-info-form :deep(.mb-0) {
  margin-bottom: 16px;
}
</style>