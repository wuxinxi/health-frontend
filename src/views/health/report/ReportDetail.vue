<template>
  <div class="report-detail-container">
    <h2>体检报告详情</h2>
    <el-card class="report-card" shadow="hover" v-if="mockData.bf">
      <template #header>
        <div class="card-header">
          <span>血脂报告</span>
        </div>
      </template>
      <BloodFatReport :data="mockData.bf" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.bo">
      <template #header>
        <div class="card-header">
          <span>血氧报告</span>
        </div>
      </template>
      <BloodOxygenReport :data="mockData.bo" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.bp">
      <template #header>
        <div class="card-header">
          <span>血压报告</span>
        </div>
      </template>
      <BloodPressureReport :data="mockData.bp" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.temperature">
      <template #header>
        <div class="card-header">
          <span>体温报告</span>
        </div>
      </template>
      <TemperatureReport :data="mockData.temperature" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.ue">
      <template #header>
        <div class="card-header">
          <span>尿常规报告</span>
        </div>
      </template>
      <UrineReport :data="mockData.ue" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.vision">
      <template #header>
        <div class="card-header">
          <span>视力报告</span>
        </div>
      </template>
      <VisionReport :data="mockData.vision" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.waist_hip_rate">
      <template #header>
        <div class="card-header">
          <span>腰臀比报告</span>
        </div>
      </template>
      <WaistHipRateReport :data="mockData.waist_hip_rate" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.rtcf">
      <template #header>
        <div class="card-header">
          <span>人体成分报告</span>
        </div>
      </template>
      <BodyCompositionReport :data="mockData.rtcf" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.hemoglobin">
      <template #header>
        <div class="card-header">
          <span>血红蛋白报告</span>
        </div>
      </template>
      <HemoglobinReport :data="mockData.hemoglobin" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.bs">
      <template #header>
        <div class="card-header">
          <span>血糖报告</span>
        </div>
      </template>
      <BloodSugarReport :data="mockData.bs" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.ua">
      <template #header>
        <div class="card-header">
          <span>尿酸报告</span>
        </div>
      </template>
      <UricAcidReport :data="mockData.ua" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.cholesterol">
      <template #header>
        <div class="card-header">
          <span>胆固醇报告</span>
        </div>
      </template>
      <CholesterolReport :data="mockData.cholesterol" />
    </el-card>

    <el-card class="report-card" shadow="hover" v-if="mockData.ecg">
      <template #header>
        <div class="card-header">
          <span>心电图报告</span>
        </div>
      </template>
      <ECGReport :data="mockData.ecg" />
    </el-card>
  </div>
</template>

<script setup>
import BloodFatReport from './components/BloodFatReport.vue';
import BloodOxygenReport from './components/BloodOxygenReport.vue';
import BloodPressureReport from './components/BloodPressureReport.vue';
import BloodSugarReport from './components/BloodSugarReport.vue';
import BodyCompositionReport from './components/BodyCompositionReport.vue';
import CholesterolReport from './components/CholesterolReport.vue';
import ECGReport from './components/ECGReport.vue';
import HemoglobinReport from './components/HemoglobinReport.vue';
import TemperatureReport from './components/TemperatureReport.vue';
import UricAcidReport from './components/UricAcidReport.vue';
import UrineReport from './components/UrineReport.vue';
import VisionReport from './components/VisionReport.vue';
import WaistHipRateReport from './components/WaistHipRateReport.vue';


const suggestion = `
在 Vue3 的onMounted钩子中获取route.meta失败，通常是由以下原因导致的：
问题原因分析
路由守卫执行时机：如果路由守卫 (如beforeEach) 中有异步操作，可能会延迟meta数据的设置。onMounted触发时，守卫可能尚未完全执行完毕。
组件缓存：使用keep-alive缓存的组件不会重复触发onMounted，导致获取的meta可能是旧数据。
路由懒加载：异步路由组件加载时，路由信息可能尚未完全解析。
生命周期差异：onMounted是 DOM 挂载完成的钩子，而路由信息更新可能发生在稍后的微任务队列中。
解决方案
1. 使用nextTick延迟获取
javascript
import { onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'

export default {
  setup() {
    const route = useRoute()
    
    onMounted(() => {
      nextTick(() => {
        // 在DOM更新完成的下一个tick获取meta
        console.log(route.meta)
      })
    })
  }
}
2. 使用watch监听路由变化
javascript
import { watch } from 'vue'
import { useRoute } from 'vue-router'

export default {
  setup() {
    const route = useRoute()
    
    watch(() => route.meta, (newMeta) => {
      console.log('Route meta updated:', newMeta)
    }, { immediate: true }) // 立即执行一次
  }
}
3. 在路由守卫中确保同步设置 meta
javascript
// router.js
router.beforeEach((to, from, next) => {
  // 确保meta数据同步设置
  to.meta.title = 'Page Title' // 避免异步操作
  next()
})
4. 针对缓存组件使用onActivated
javascript
import { onActivated } from 'vue'
import { useRoute } from 'vue-router'

export default {
  setup() {
    const route = useRoute()
    
    onActivated(() => {
      console.log('Current meta:', route.meta)
    })
  }
}


最佳实践建议
避免在路由守卫中使用异步操作，确保meta数据在导航开始时就已设置完成。
优先使用watch监听路由变化，而不是依赖生命周期钩子。
检查路由配置，确保meta字段正确设置：
`
// Mock data based on SQL schema
const mockData = {
  bf: [
    { cholesterol: 5.2, hdl: 1.5, ldl: 3.0, trig: 1.8, measured_at: '2023-10-26 10:00:00', ai_suggestion: '血脂正常' },
    { cholesterol: 5.5, hdl: 1.6, ldl: 3.2, trig: 2.0, measured_at: '2023-11-26 10:00:00', ai_suggestion: '血脂略高' },
  ],
  bo: [
    { bloodOxygenSaturation: 98, heartRate: 75, measuredAt: '2023-10-26 10:00:00', aiSuggestion: suggestion },
    { bloodOxygenSaturation: 97, heartRate: 78, measuredAt: '2023-11-26 10:00:00', aiSuggestion: suggestion },
  ],
  bp: [
    { systolic_pressure: 120, diastolic_pressure: 80, heart_rate: 70, measured_at: '2023-10-26 10:00:00', ai_suggestion: '血压正常' },
    { systolic_pressure: 125, diastolic_pressure: 82, heart_rate: 72, measured_at: '2023-11-26 10:00:00', ai_suggestion: '血压略高' },
  ],
  temperature: [
    { temperature: 36.5, measured_at: '2023-10-26 10:00:00', ai_suggestion: '体温正常' },
    { temperature: 36.8, measured_at: '2023-11-26 10:00:00', ai_suggestion: '体温正常' },
  ],
  ue: [
    { bil: '-', bld: '-', glu: '-', ket: '-', leu: '-', nit: '-', ph: '7.0', pro: '-', sg: '1.020', uro: '-', vc: '-', measured_at: '2023-10-26 10:00:00', ai_suggestion: '尿常规正常' },
    { bil: '-', bld: '-', glu: '-', ket: '+', leu: '-', nit: '-', ph: '6.5', pro: '-', sg: '1.025', uro: '-', vc: '-', measured_at: '2023-11-26 10:00:00', ai_suggestion: '尿酮体阳性' },
  ],
  vision: [
    { eleft: '5.0', eright: '5.0', qjs_left: '0', qjs_right: '0', zda_left: '0', zda_right: '0', zjc_left: '0', zjc_right: '0', measured_at: '2023-10-26 10:00:00', ai_suggestion: '视力正常' },
    { eleft: '4.9', eright: '4.8', qjs_left: '-0.5', qjs_right: '-0.75', zda_left: '180', zda_right: '10', zjc_left: '-0.25', zjc_right: '-0.5', measured_at: '2023-11-26 10:00:00', ai_suggestion: '近视' },
  ],
  waist_hip_rate: [
    { waist_line: '80', hip_line: '90', ratio: '0.89', measured_at: '2023-10-26 10:00:00', ai_suggestion: '腰臀比正常' },
    { waist_line: '85', hip_line: '92', ratio: '0.92', measured_at: '2023-11-26 10:00:00', ai_suggestion: '腰臀比偏高' },
  ],
  rtcf: [
    { height: 170, weight: 65, bmi: 22.5, bmr: 1500, body_fat: 20, bodyfat_left_arm: 2.5, bodyfat_left_leg: 5, bodyfat_right_arm: 2.6, bodyfat_right_leg: 5.1, bodyfat_trunk: 10, bone: 3, lbm: 52, muscle: 48, muscleRate: 73.8, protein: 15, subfat: 12, visfat: 5, water: 55, sinew: 45, sinew_left_arm: 5, sinew_left_leg: 10, sinew_right_arm: 5.1, sinew_right_leg: 10.2, sinew_trunk: 15, score: 85, measured_at: '2023-10-26', ai_suggestion: '人体成分正常' },
    { height: 170, weight: 68, bmi: 23.5, bmr: 1550, body_fat: 22, bodyfat_left_arm: 2.7, bodyfat_left_leg: 5.2, bodyfat_right_arm: 2.8, bodyfat_right_leg: 5.3, bodyfat_trunk: 11, bone: 3.1, lbm: 53, muscle: 49, muscleRate: 72.1, protein: 16, subfat: 13, visfat: 6, water: 54, sinew: 46, sinew_left_arm: 5.2, sinew_left_leg: 10.5, sinew_right_arm: 5.3, sinew_right_leg: 10.6, sinew_trunk: 16, score: 80, measured_at: '2023-11-26', ai_suggestion: '体脂率略高' },
  ],
  hemoglobin: [
    { hb: 140, hct: 42, measured_at: '2023-10-26 10:00:00', ai_suggestion: '血红蛋白正常' },
    { hb: 135, hct: 40, measured_at: '2023-11-26 10:00:00', ai_suggestion: '血红蛋白正常' },
  ],
  bs: [
    { bs: 5.0, measured_at: '2023-10-26 10:00:00', ai_suggestion: '血糖正常' },
    { bs: 5.5, measured_at: '2023-11-26 10:00:00', ai_suggestion: '血糖正常' },
  ],
  ua: [
    { ua: 300, measured_at: '2023-10-26 10:00:00', ai_suggestion: '尿酸正常' },
    { ua: 350, measured_at: '2023-11-26 10:00:00', ai_suggestion: '尿酸正常' },
  ],
  cholesterol: [
    { cholesterol: 5.2, measured_at: '2023-10-26 10:00:00', ai_suggestion: '胆固醇正常' },
    { cholesterol: 5.5, measured_at: '2023-11-26 10:00:00', ai_suggestion: '胆固醇略高' },
  ],
  ecg: [
    { HR: 70, PR: 160, QRS: 80, QT: 380, QTc: 420, Pd: 100, RV5: 15, RV6: 18, SV1: 5, SV2: 8, PAxis: 60, QRSAxis: 90, TAxis: 45, RESULT: '正常心电图', filePath: '', measured_at: '2023-10-26 10:00:00', ai_suggestion: '心电图正常' },
    { HR: 75, PR: 170, QRS: 85, QT: 390, QTc: 430, Pd: 110, RV5: 16, RV6: 19, SV1: 6, SV2: 9, PAxis: 65, QRSAxis: 95, TAxis: 50, RESULT: '正常心电图', filePath: '', measured_at: '2023-11-26 10:00:00', ai_suggestion: '心电图正常' },
  ],
};

</script>

<style scoped>
.report-detail-container {
  padding: 20px;
}

.report-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 1.1em;
}
</style>