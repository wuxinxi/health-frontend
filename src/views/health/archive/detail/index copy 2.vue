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
              <el-button link type="primary" @click="toggleEdit">{{ isEditing ? '保存基本信息' : '编辑' }}</el-button>
            </div>
          </template>
          <el-form :model="basicInfo" :rules="basicInfoRules" ref="basicInfoRef" label-width="100px" class="basic-info-form">
            <el-row :gutter="15">
              <el-col :span="12">
                <el-form-item label="姓名" prop="name">
                  <el-input v-model="basicInfo.name" :disabled="!isEditing" placeholder="请输入姓名" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="性别" prop="gender">
                  <!-- Changed from el-input to el-radio-group -->
                  <el-radio-group v-model="basicInfo.gender" :disabled="!isEditing">
                    <el-radio label="0">男</el-radio>
                    <el-radio label="1">女</el-radio>
                    <el-radio label="2">未知</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="身份证号" prop="idCard">
                  <el-input v-model="basicInfo.idCard" :disabled="!isEditing" placeholder="请输入身份证号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="出生日期" prop="birthDate">
                   <!-- Changed from el-input to el-date-picker -->
                  <el-date-picker
                    v-model="basicInfo.birthDate"
                    type="date"
                    placeholder="选择日期"
                    :disabled="!isEditing"
                    value-format="YYYY-MM-DD"
                    style="width: 100%;"
                  />
                </el-form-item>
              </el-col>
               <el-col :span="12">
                <el-form-item label="会员卡号" prop="memberCard">
                  <el-input v-model="basicInfo.memberCard" :disabled="!isEditing" placeholder="请输入会员卡号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="本人电话" prop="phone">
                  <el-input v-model="basicInfo.phone" :disabled="!isEditing" placeholder="请输入手机号码" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="人群分类" prop="populationGroup">
                   <el-select v-model="basicInfo.populationGroup" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add options here -->
                     <el-option label="一般人群" value="1"></el-option>
                   </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                 <el-form-item label="疾病类型" prop="diseaseTypes">
                   <el-checkbox-group v-model="basicInfo.diseaseTypes" :disabled="!isEditing">
                     <!-- Add options here -->
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <el-checkbox label="高血糖">高血糖</el-checkbox>
                     <el-checkbox label="高血脂">高血脂</el-checkbox>
                     <!-- ... other disease types ... -->
                   </el-checkbox-group>
                 </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="血型" prop="bloodType">
                  <!-- Changed from el-input to el-select -->
                  <el-select v-model="basicInfo.bloodType" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                    <el-option label="A型" value="A"></el-option>
                    <el-option label="B型" value="B"></el-option>
                    <el-option label="AB型" value="AB"></el-option>
                    <el-option label="O型" value="O"></el-option>
                    <el-option label="不详" value="Unknown"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                 <el-form-item label="RH血型" prop="rhBloodType">
                   <el-select v-model="basicInfo.rhBloodType" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <el-option label="阴性" value="Negative"></el-option>
                     <el-option label="阳性" value="Positive"></el-option>
                     <el-option label="不详" value="Unknown"></el-option>
                   </el-select>
                 </el-form-item>
              </el-col>
               <el-col :span="8">
                 <!-- Placeholder for RH Blood Type -->
               </el-col>
              <el-col :span="8">
                <el-form-item label="身高(cm)" prop="height">
                  <el-input-number v-model="basicInfo.height" :min="0" controls-position="right" :disabled="!isEditing" placeholder="身高" style="width: 100%;" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="体重(kg)" prop="weight">
                  <el-input-number v-model="basicInfo.weight" :min="0" :precision="1" controls-position="right" :disabled="!isEditing" placeholder="体重" style="width: 100%;" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="腰围(cm)" prop="waist">
                  <el-input-number v-model="basicInfo.waist" :min="0" controls-position="right" :disabled="!isEditing" placeholder="腰围" style="width: 100%;" />
                </el-form-item>
              </el-col>
               <el-col :span="12">
                 <el-form-item label="职业" prop="occupation">
                   <el-select v-model="basicInfo.occupation" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add occupation options here -->
                   </el-select>
                 </el-form-item>
               </el-col>
               <el-col :span="12">
                 <el-form-item label="教育程度" prop="education">
                   <el-select v-model="basicInfo.education" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add education options here -->
                   </el-select>
                 </el-form-item>
               </el-col>
               <!-- Lifestyle Habits -->
               <el-col :span="24">
                 <el-form-item label="生活习惯" prop="lifestyleHabits">
                   <el-checkbox-group v-model="basicInfo.lifestyleHabits" :disabled="!isEditing">
                     <el-checkbox label="咖啡">咖啡</el-checkbox>
                     <el-checkbox label="吸烟">吸烟</el-checkbox>
                     <el-checkbox label="饮酒">饮酒</el-checkbox>
                     <el-checkbox label="熬夜">熬夜</el-checkbox>
                     <el-checkbox label="伏案">伏案</el-checkbox>
                     <el-checkbox label="手机控">手机控</el-checkbox>
                     <el-checkbox label="电脑控">电脑控</el-checkbox>
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <!-- Health Needs -->
               <el-col :span="24">
                 <el-form-item label="健康需求" prop="healthNeeds">
                   <el-checkbox-group v-model="basicInfo.healthNeeds" :disabled="!isEditing">
                     <el-checkbox label="运动指导">运动指导</el-checkbox>
                     <el-checkbox label="亚健康调理">亚健康调理</el-checkbox>
                     <el-checkbox label="慢性病调理">慢性病调理</el-checkbox>
                     <el-checkbox label="康复">康复</el-checkbox>
                     <el-checkbox label="膳食营养指导">膳食营养指导</el-checkbox>
                     <el-checkbox label="文化活动">文化活动</el-checkbox>
                     <el-checkbox label="健康指导">健康指导</el-checkbox>
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <!-- Disease Needs -->
               <el-col :span="24">
                 <el-form-item label="疾病需求" prop="diseaseNeeds">
                   <el-checkbox-group v-model="basicInfo.diseaseNeeds" :disabled="!isEditing">
                     <el-checkbox label="上门静点">上门静点</el-checkbox>
                     <el-checkbox label="家庭急救">家庭急救</el-checkbox>
                     <el-checkbox label="用药指导">用药指导</el-checkbox>
                     <el-checkbox label="健康指标监测">健康指标监测</el-checkbox>
                     <el-checkbox label="针灸推拿">针灸推拿</el-checkbox>
                     <el-checkbox label="中药用药">中药用药</el-checkbox>
                     <el-checkbox label="民族医药">民族医药</el-checkbox>
                     <el-checkbox label="就医陪同">就医陪同</el-checkbox>
                     <el-checkbox label="海荣湾301就诊">海荣湾301就诊</el-checkbox>
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <!-- Address -->
               <el-col :span="12">
                 <el-form-item label="地址" prop="address">
                    <!-- Use el-cascader for province/city/district selection -->
                    <el-cascader
                      v-model="basicInfo.address"
                      :options="addressOptions"
                      :props="{ expandTrigger: 'hover' }"
                      placeholder="请选择省/市/区"
                      :disabled="!isEditing"
                      style="width: 100%;"
                    />
                 </el-form-item>
               </el-col>
               <el-col :span="12">
                 <el-form-item label="详细地址" prop="detailedAddress">
                   <el-input v-model="basicInfo.detailedAddress" :disabled="!isEditing" placeholder="请输入详细地址" />
                 </el-form-item>
               </el-col>
               <!-- Personal Tags -->
               <el-col :span="24">
                 <el-form-item label="个人标签" prop="personalTags">
                   <!-- Simple input for now, could be enhanced with tag component -->
                   <el-input v-model="basicInfo.personalTags" :disabled="!isEditing" placeholder="输入标签，用逗号分隔" />
                 </el-form-item>
               </el-col>
            </el-row>
          </el-form>
        </el-card>

        <!-- 健康标签卡片 (Existing) -->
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

        <!-- 新增：健康状况 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>健康状况</span>
               <!-- Add edit button if needed -->
            </div>
          </template>
          <el-form :model="healthStatusInfo" ref="healthStatusRef" label-width="100px">
             <el-row :gutter="15">
               <el-col :span="24">
                 <el-form-item label="健康症状" prop="symptoms">
                   <el-checkbox-group v-model="healthStatusInfo.symptoms" :disabled="!isEditing">
                     <el-checkbox label="失眠">失眠</el-checkbox>
                     <el-checkbox label="乏力">乏力</el-checkbox>
                     <el-checkbox label="多尿">多尿</el-checkbox>
                     <!-- ... other symptoms ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="用药史" prop="medicationHistory">
                   <el-checkbox-group v-model="healthStatusInfo.medicationHistory" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="降压药">降压药</el-checkbox>
                     <!-- ... other medications ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="药物过敏史" prop="drugAllergies">
                   <el-checkbox-group v-model="healthStatusInfo.drugAllergies" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="青霉素">青霉素</el-checkbox>
                     <!-- ... other drug allergies ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="物品过敏史" prop="substanceAllergies">
                   <el-checkbox-group v-model="healthStatusInfo.substanceAllergies" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="鸡蛋">鸡蛋</el-checkbox>
                     <!-- ... other substance allergies ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="暴露史" prop="exposureHistory">
                   <el-checkbox-group v-model="healthStatusInfo.exposureHistory" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="化学品">化学品</el-checkbox>
                     <!-- ... other exposures ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="遗传病史" prop="geneticHistory">
                   <el-checkbox-group v-model="healthStatusInfo.geneticHistory" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <!-- ... other genetic diseases ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="残疾情况" prop="disabilityStatus">
                   <el-checkbox-group v-model="healthStatusInfo.disabilityStatus" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="视力残疾">视力残疾</el-checkbox>
                     <!-- ... other disabilities ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
             </el-row>
          </el-form>
        </el-card>

        <!-- 新增：既往史 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>既往史</span>
               <!-- Add edit button if needed -->
            </div>
          </template>
           <el-form :model="pastHistoryInfo" ref="pastHistoryRef" label-width="100px">
             <el-row :gutter="15">
               <el-col :span="24">
                 <el-form-item label="疾病" prop="diseases">
                   <el-checkbox-group v-model="pastHistoryInfo.diseases" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <!-- ... other past diseases ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="手术" prop="surgeries">
                   <el-checkbox-group v-model="pastHistoryInfo.surgeries" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="心脏">心脏</el-checkbox>
                     <!-- ... other surgeries ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <!-- Add Trauma and Blood Transfusion if needed -->
             </el-row>
           </el-form>
        </el-card>

        <!-- 新增：家族史 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>家族史</span>
               <!-- Add edit button if needed -->
            </div>
          </template>
          <el-form :model="familyHistoryInfo" ref="familyHistoryRef" label-width="100px">
             <el-row :gutter="15">
               <el-col :span="24">
                 <el-form-item label="父亲" prop="father">
                   <el-checkbox-group v-model="familyHistoryInfo.father" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <!-- ... other diseases ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="母亲" prop="mother">
                   <el-checkbox-group v-model="familyHistoryInfo.mother" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <!-- ... other diseases ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="兄弟姐妹" prop="siblings">
                   <el-checkbox-group v-model="familyHistoryInfo.siblings" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <!-- ... other diseases ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="子女" prop="children">
                   <el-checkbox-group v-model="familyHistoryInfo.children" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <!-- ... other diseases ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
             </el-row>
          </el-form>
        </el-card>

        <!-- 新增：生活方式 -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>生活方式</span>
               <!-- Add edit button if needed -->
            </div>
          </template>
          <el-form :model="lifestyleInfo" ref="lifestyleRef" label-width="120px">
             <el-row :gutter="15">
               <!-- Physical Activity -->
               <el-col :span="8">
                 <el-form-item label="锻炼频率" prop="exerciseFrequency">
                   <el-select v-model="lifestyleInfo.exerciseFrequency" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add frequency options -->
                   </el-select>
                 </el-form-item>
               </el-col>
               <el-col :span="8">
                 <el-form-item label="每次锻炼时间" prop="exerciseDuration">
                   <el-select v-model="lifestyleInfo.exerciseDuration" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add duration options -->
                   </el-select>
                 </el-form-item>
               </el-col>
               <el-col :span="8">
                 <el-form-item label="锻炼方式" prop="exerciseMethod">
                   <el-input v-model="lifestyleInfo.exerciseMethod" :disabled="!isEditing" placeholder="请输入锻炼方式" />
                 </el-form-item>
               </el-col>
               <!-- Alcohol Consumption -->
               <el-col :span="8">
                 <el-form-item label="饮酒频率" prop="drinkingFrequency">
                   <el-select v-model="lifestyleInfo.drinkingFrequency" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add frequency options -->
                   </el-select>
                 </el-form-item>
               </el-col>
               <el-col :span="8">
                 <el-form-item label="饮酒年龄(年)" prop="drinkingStartAge">
                   <el-input-number v-model="lifestyleInfo.drinkingStartAge" :min="0" controls-position="right" :disabled="!isEditing" placeholder="年龄" style="width: 100%;" />
                 </el-form-item>
               </el-col>
               <el-col :span="8"></el-col> <!-- Placeholder -->
               <!-- Smoking Status -->
               <el-col :span="8">
                 <el-form-item label="吸烟状况" prop="smokingStatus">
                   <el-select v-model="lifestyleInfo.smokingStatus" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add status options -->
                   </el-select>
                 </el-form-item>
               </el-col>
               <el-col :span="8">
                 <el-form-item label="吸烟史(年)" prop="smokingYears">
                   <el-input-number v-model="lifestyleInfo.smokingYears" :min="0" controls-position="right" :disabled="!isEditing" placeholder="年数" style="width: 100%;" />
                 </el-form-item>
               </el-col>
               <el-col :span="8">
                 <el-form-item label="被动吸烟" prop="passiveSmoking">
                   <el-select v-model="lifestyleInfo.passiveSmoking" placeholder="请选择" :disabled="!isEditing" style="width: 100%;">
                     <!-- Add options: e.g., Yes, No -->
                     <el-option label="是" value="yes"></el-option>
                     <el-option label="否" value="no"></el-option>
                   </el-select>
                 </el-form-item>
               </el-col>
               <!-- Dietary Habits -->
               <el-col :span="24">
                 <el-form-item label="饮食习惯" prop="dietaryHabits">
                   <el-checkbox-group v-model="lifestyleInfo.dietaryHabits" :disabled="!isEditing">
                     <el-checkbox label="常清淡">常清淡</el-checkbox>
                     <el-checkbox label="常素食">常素食</el-checkbox>
                     <el-checkbox label="常盐重">常盐重</el-checkbox>
                     <el-checkbox label="常喜辣">常喜辣</el-checkbox>
                     <el-checkbox label="常荤食">常荤食</el-checkbox>
                     <el-checkbox label="常油炸">常油炸</el-checkbox>
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
             </el-row>
          </el-form>
        </el-card>

        <!-- 病史记录卡片 (Existing - Moved down) -->
        <el-card class="mb-4">
          <template #header>
            <div class="card-header">
              <span>病史记录</span>
               <!-- Add edit button if needed -->
            </div>
          </template>
          <el-form :model="medicalRecords" ref="medicalRecordsRef" label-width="100px">
             <el-row :gutter="15">
               <el-col :span="24">
                 <el-form-item label="疾病" prop="diseases">
                   <el-checkbox-group v-model="medicalRecords.diseases" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="高血压">高血压</el-checkbox>
                     <!-- ... other diseases ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <el-col :span="24">
                 <el-form-item label="手术" prop="surgeries">
                   <el-checkbox-group v-model="medicalRecords.surgeries" :disabled="!isEditing">
                     <el-checkbox label="无">无</el-checkbox>
                     <el-checkbox label="心脏">心脏</el-checkbox>
                     <!-- ... other surgeries ... -->
                   </el-checkbox-group>
                 </el-form-item>
               </el-col>
               <!-- Add Trauma and Blood Transfusion if needed -->
             </el-row>
           </el-form>
        </el-card>

        <!-- 新增：总保存按钮 -->
        <div style="text-align: center; margin-top: 20px;">
           <el-button type="primary" @click="saveAll" :disabled="!isEditing">保 存</el-button>
        </div>

      </el-col>
    </el-row>

    <!-- 添加病史记录弹窗 (Existing) -->
    <el-dialog
      v-model="dialogVisible"
      title="添加病史记录"
      width="500px"
      append-to-body
    >
      <!-- ... existing dialog content ... -->
    </el-dialog>
  </div>
</template>

<script setup name="Detail">
import { calculateAge, desensitizePhoneNumber } from '@/utils'
import { ref, reactive, getCurrentInstance , onMounted} from 'vue'
import UserAvatar from '@/components/UserAvatar'
import { getDetailByArchiveId } from '@/api/health/archive_detail'
// Import province/city data if using el-cascader locally
// import { regionData } from 'element-china-area-data'; // Example import

const { proxy } = getCurrentInstance();
const { sys_user_sex } = proxy.useDict('sys_user_sex');

// Refs for new forms
const healthStatusRef = ref();
const pastHistoryRef = ref();
const familyHistoryRef = ref();
const lifestyleRef = ref();

// Address options for el-cascader (replace with actual data source)
const addressOptions = ref([]); // e.g., load from API or use a library like element-china-area-data

onMounted(() => {
  const archiveMeta = history.state
  const archiveId = archiveMeta.id
  // ... existing onMounted logic ...

  // Initialize new form data (potentially fetched later)
  // ...

  getArchiveDetail(archiveId)
})


// 用户基本信息 (Existing)
const userInfo = reactive({
  // ... existing user info ...
})

// 基本信息数据 (Expanded)
const basicInfo = reactive({
  name: '',
  gender: '', // Use '0', '1', '2' for radio group
  idCard: '',
  birthDate: '',
  memberCard: '',
  phone: '',
  populationGroup: '', // e.g., '1'
  diseaseTypes: [], // Array for checkboxes
  bloodType: '', // e.g., 'A', 'B', 'O', 'AB', 'Unknown'
  rhBloodType: '', // e.g., 'Negative', 'Positive', 'Unknown'
  height: null,
  weight: null,
  waist: null, // Added waist
  bmi: '',
  occupation: '',
  education: '',
  lifestyleHabits: [], // Array for checkboxes
  healthNeeds: [], // Array for checkboxes
  diseaseNeeds: [], // Array for checkboxes
  address: [], // Array for el-cascader [province, city, district]
  detailedAddress: '',
  personalTags: '', // String, comma-separated or handle as array
})

// 新增：健康状况数据
const healthStatusInfo = reactive({
  symptoms: [],
  medicationHistory: [],
  drugAllergies: [],
  substanceAllergies: [],
  exposureHistory: [],
  geneticHistory: [],
  disabilityStatus: [],
});

// 新增：既往史数据
const pastHistoryInfo = reactive({
  diseases: [],
  surgeries: [],
  // trauma: [], // Add if needed
  // bloodTransfusions: [], // Add if needed
});

// 新增：家族史数据
const familyHistoryInfo = reactive({
  father: [],
  mother: [],
  siblings: [],
  children: [],
});

// 新增：生活方式数据
const lifestyleInfo = reactive({
  exerciseFrequency: '',
  exerciseDuration: '',
  exerciseMethod: '',
  drinkingFrequency: '',
  drinkingStartAge: null,
  smokingStatus: '',
  smokingYears: null,
  passiveSmoking: '', // e.g., 'yes', 'no'
  dietaryHabits: [], // Array for checkboxes
});


// 健康标签数据 (Existing)
const healthTags = ref([
  // ... existing health tags ...
])

// 病史记录数据 (Existing)
const medicalRecords = ref([
 // ... existing medical records ...
])

// 获取档案详情信息 (Modify to populate new fields)
function getArchiveDetail(archiveId){
  getDetailByArchiveId(archiveId).then(response => {
    const detail = response.data
    // Populate basicInfo
    userInfo.avatar = detail.avatar
    basicInfo.height = detail.height
    basicInfo.weight = detail.weight
    basicInfo.bloodType = detail.bloodType
    basicInfo.idCard = detail.idCard // Example
    basicInfo.memberCard = detail.memberCard // Example
    basicInfo.populationGroup = detail.populationGroup // Example
    basicInfo.diseaseTypes = detail.diseaseTypes || [] // Example (ensure it's an array)
    basicInfo.rhBloodType = detail.rhBloodType // Example
    basicInfo.waist = detail.waist // Example
    basicInfo.occupation = detail.occupation // Example
    basicInfo.education = detail.education // Example
    basicInfo.lifestyleHabits = detail.lifestyleHabits || [] // Example
    basicInfo.healthNeeds = detail.healthNeeds || [] // Example
    basicInfo.diseaseNeeds = detail.diseaseNeeds || [] // Example
    basicInfo.address = detail.address || [] // Example [province, city, district]
    basicInfo.detailedAddress = detail.detailedAddress // Example
    basicInfo.personalTags = detail.personalTags // Example

    // Populate healthStatusInfo
    Object.assign(healthStatusInfo, {
        symptoms: detail.symptoms || [],
        medicationHistory: detail.medicationHistory || [],
        drugAllergies: detail.drugAllergies || [],
        substanceAllergies: detail.substanceAllergies || [],
        exposureHistory: detail.exposureHistory || [],
        geneticHistory: detail.geneticHistory || [],
        disabilityStatus: detail.disabilityStatus || [],
    });

    // Populate pastHistoryInfo
    Object.assign(pastHistoryInfo, {
        diseases: detail.pastDiseases || [],
        surgeries: detail.pastSurgeries || [],
    });

    // Populate familyHistoryInfo
    Object.assign(familyHistoryInfo, {
        father: detail.familyFather || [],
        mother: detail.familyMother || [],
        siblings: detail.familySiblings || [],
        children: detail.familyChildren || [],
    });

     // Populate lifestyleInfo
    Object.assign(lifestyleInfo, {
        exerciseFrequency: detail.exerciseFrequency,
        exerciseDuration: detail.exerciseDuration,
        exerciseMethod: detail.exerciseMethod,
        drinkingFrequency: detail.drinkingFrequency,
        drinkingStartAge: detail.drinkingStartAge,
        smokingStatus: detail.smokingStatus,
        smokingYears: detail.smokingYears,
        passiveSmoking: detail.passiveSmoking,
        dietaryHabits: detail.dietaryHabits || [],
    });


    // Calculate BMI (Existing)
    if (detail.height && detail.weight) {
      const height = detail.height / 100; // 身高转换为米
      const weight = detail.weight;
      const bmi = (weight / (height * height)).toFixed(1);
      basicInfo.bmi = bmi
    } else {
      basicInfo.bmi = '';
    }

    // Update user info card if needed
    // userInfo.lastUpdate = detail.updateTime // Example
    // userInfo.dataCompleteness = calculateCompleteness(...) // Example
  })
}

// 查看病史记录详情 (Existing)
const viewRecord = (record) => {
  // ... existing viewRecord logic ...
}

// 删除病史记录 (Existing)
const deleteRecord = (record) => {
 // ... existing deleteRecord logic ...
}

// 添加病史记录表单数据 (Existing)
const recordForm = reactive({
  // ... existing recordForm ...
})

// 表单验证规则 (Existing)
const recordRules = {
 // ... existing recordRules ...
}

// 记录类型选项 (Existing)
const recordTypes = [
 // ... existing recordTypes ...
]

// 弹窗显示状态 (Existing)
const dialogVisible = ref(false)
const recordFormRef = ref()

// 添加病史记录 (Existing)
const addMedicalRecord = () => {
 // ... existing addMedicalRecord logic ...
}

// 提交表单 (Existing)
const submitRecord = () => {
 // ... existing submitRecord logic ...
}

// 取消添加 (Existing)
const cancelRecord = () => {
 // ... existing cancelRecord logic ...
}

// 编辑状态 (Existing)
const isEditing = ref(false);
const basicInfoRef = ref(); // Existing ref for basic info form

// 基本信息表单验证规则 (Expanded - Add rules for new fields)
const basicInfoRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }], // Changed trigger
  idCard: [
      // Add validation rules for ID card if needed
      // { pattern: /^\d{17}(\d|X)$/i, message: '请输入有效的身份证号', trigger: 'blur' }
  ],
  birthDate: [{ required: true, message: '请选择出生日期', trigger: 'change' }], // Changed trigger
  phone: [
      { required: true, message: '请输入手机号码', trigger: 'blur' },
      // { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码', trigger: 'blur' }
  ],
  height: [{ required: true, message: '请输入身高', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入体重', trigger: 'blur' }],
  bloodType: [{ required: true, message: '请选择血型', trigger: 'change' }], // Changed trigger
  // Add rules for other new basicInfo fields as needed
  address: [{ required: true, message: '请选择地址', trigger: 'change' }],
  detailedAddress: [{ required: true, message: '请输入详细地址', trigger: 'blur' }],
};

// 新增：总保存功能
const saveAll = () => {
  // Validate all forms if needed
  let isValid = true;
  const formsToValidate = [basicInfoRef, healthStatusRef, pastHistoryRef, familyHistoryRef, lifestyleRef];

  // Example validation (adapt as needed)
  basicInfoRef.value.validate((valid) => {
    if (!valid) {
      isValid = false;
      proxy.$modal.msgError('请检查基本信息表单');
    }
  });

  // Add validation for other forms if they have rules

  if (isValid) {
    // Combine all data
    const combinedData = {
      ...basicInfo,
      ...healthStatusInfo,
      ...pastHistoryInfo, // Be mindful of potential naming conflicts if keys are the same across objects
      ...familyHistoryInfo,
      ...lifestyleInfo,
      // Add archiveId or other necessary identifiers
      id: history.state.id // Assuming archiveId is stored here
    };

    console.log("Saving data:", combinedData);
    // --- Call your API endpoint to save the combined data ---
    // e.g., updateArchiveDetail(combinedData).then(...)

    proxy.$modal.msgSuccess('保存成功');
    isEditing.value = false; // Exit edit mode after successful save
  } else {
     console.log("Validation failed");
  }
};


// 切换编辑状态 (Modified to handle overall edit state)
const toggleEdit = () => {
  if (isEditing.value) {
     // If currently editing, trigger the save function instead of just validating basicInfo
     saveAll();
  } else {
    isEditing.value = true;
    // Optionally fetch fresh data again when entering edit mode
    // getArchiveDetail(history.state.id);
  }
};

</script>

<style scoped>
/* ... existing styles ... */

/* Add styles for checkbox groups if needed */
.el-checkbox-group {
  line-height: 1.5; /* Improve spacing for checkboxes */
}
.el-checkbox {
  margin-right: 15px; /* Add spacing between checkboxes */
  margin-bottom: 5px; /* Add spacing below checkboxes */
}
.el-form-item {
    margin-bottom: 18px; /* Adjust form item spacing */
}
.basic-info-form :deep(.el-form-item__content) {
  /* Adjust line-height if needed, especially for radio/checkbox */
  /* line-height: 32px; */
}
</style>