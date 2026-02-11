<template>
  <div class="body-composition-container">
    <!-- 头部部分 -->
    <div class="header-section">
      <h2 class="main-title">{{ $t('views.rtcf.bodyDetail.bodyCompositionAnalysis') }}</h2>
      <p class="subtitle">{{ $t('views.rtcf.bodyDetail.bodyCompositionReport') }}</p>
    </div>

    <div class="main-content-row">
      <!-- 左侧：人体模型图 -->
      <div class="human-body-visual">
        <div class="visual-title">{{ $t('views.rtcf.bodyDetail.compositionDistribution') }}</div>
        <div class="body-guide">{{ $t('views.rtcf.bodyDetail.clickOrHover') }}</div>
        
        <div class="human-body-image">
          <img src="@/assets/images/body-bf.svg" alt="人体轮廓" class="body-outline" />
          
          <!-- 各部位指标标记 -->
          <div class="body-markers">
            <div class="marker left-arm" v-if="hasLeftArmData">
              <div class="marker-dot" @mouseenter="showTooltip('leftArm')" @mouseleave="hideTooltip"></div>
              <div class="marker-label">{{ $t('views.rtcf.bodyDetail.leftArm') }}</div>
              <div class="enhanced-tooltip" v-show="activeTooltip === 'leftArm'">
                <div class="tooltip-header">{{ $t('views.rtcf.bodyDetail.leftArmData') }}</div>
                <div class="tooltip-content">
                  <div v-if="data.sinewLeftArm" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.muscleMass') }}:</span>
                    <span class="item-value">{{ data.sinewLeftArm }}kg</span>
                    <span class="item-assessment" :class="getMuscleClass(data.sinewLeftArm, 'arm')">{{ getMuscleAssessment(data.sinewLeftArm, 'arm') }}</span>
                  </div>
                  <div v-if="data.bodyfatLeftArm" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.fatRate') }}:</span>
                    <span class="item-value">{{ data.bodyfatLeftArm }}%</span>
                    <span class="item-assessment" :class="getFatClass(data.bodyfatLeftArm, 'arm')">{{ getFatAssessment(data.bodyfatLeftArm, 'arm') }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="marker right-arm" v-if="hasRightArmData">
              <div class="marker-dot" @mouseenter="showTooltip('rightArm')" @mouseleave="hideTooltip"></div>
              <div class="marker-label">{{ $t('views.rtcf.bodyDetail.rightArm') }}</div>
              <div class="enhanced-tooltip" v-show="activeTooltip === 'rightArm'">
                <div class="tooltip-header">{{ $t('views.rtcf.bodyDetail.rightArmData') }}</div>
                <div class="tooltip-content">
                  <div v-if="data.sinewRightArm" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.muscleMass') }}:</span>
                    <span class="item-value">{{ data.sinewRightArm }}kg</span>
                    <span class="item-assessment" :class="getMuscleClass(data.sinewRightArm, 'arm')">{{ getMuscleAssessment(data.sinewRightArm, 'arm') }}</span>
                  </div>
                  <div v-if="data.bodyfatRightArm" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.fatRate') }}:</span>
                    <span class="item-value">{{ data.bodyfatRightArm }}%</span>
                    <span class="item-assessment" :class="getFatClass(data.bodyfatRightArm, 'arm')">{{ getFatAssessment(data.bodyfatRightArm, 'arm') }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="marker trunk" v-if="hasTrunkData">
              <div class="marker-dot" @mouseenter="showTooltip('trunk')" @mouseleave="hideTooltip"></div>
              <div class="marker-label">{{ $t('views.rtcf.bodyDetail.trunk') }}</div>
              <div class="enhanced-tooltip" v-show="activeTooltip === 'trunk'">
                <div class="tooltip-header">{{ $t('views.rtcf.bodyDetail.trunkData') }}</div>
                <div class="tooltip-content">
                  <div v-if="data.sinewTrunk" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.muscleMass') }}:</span>
                    <span class="item-value">{{ data.sinewTrunk }}kg</span>
                    <span class="item-assessment" :class="getMuscleClass(data.sinewTrunk, 'trunk')">{{ getMuscleAssessment(data.sinewTrunk, 'trunk') }}</span>
                  </div>
                  <div v-if="data.bodyfatTrunk" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.fatRate') }}:</span>
                    <span class="item-value">{{ data.bodyfatTrunk }}%</span>
                    <span class="item-assessment" :class="getFatClass(data.bodyfatTrunk, 'trunk')">{{ getFatAssessment(data.bodyfatTrunk, 'trunk') }}</span>
                  </div>
                  <div v-if="data.visfat" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.visceralFatLevel') }}:</span>
                    <span class="item-value">{{ data.visfat }}</span>
                    <span class="item-assessment" :class="getVisfatClass(data.visfat)">{{ getVisfatAssessment(data.visfat) }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="marker left-leg" v-if="hasLeftLegData">
              <div class="marker-dot" @mouseenter="showTooltip('leftLeg')" @mouseleave="hideTooltip"></div>
              <div class="marker-label">{{ $t('views.rtcf.bodyDetail.leftLeg') }}</div>
              <div class="enhanced-tooltip" v-show="activeTooltip === 'leftLeg'">
                <div class="tooltip-header">{{ $t('views.rtcf.bodyDetail.leftLegData') }}</div>
                <div class="tooltip-content">
                  <div v-if="data.sinewLeftLeg" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.muscleMass') }}:</span>
                    <span class="item-value">{{ data.sinewLeftLeg }}kg</span>
                    <span class="item-assessment" :class="getMuscleClass(data.sinewLeftLeg, 'leg')">{{ getMuscleAssessment(data.sinewLeftLeg, 'leg') }}</span>
                  </div>
                  <div v-if="data.bodyfatLeftLeg" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.fatRate') }}:</span>
                    <span class="item-value">{{ data.bodyfatLeftLeg }}%</span>
                    <span class="item-assessment" :class="getFatClass(data.bodyfatLeftLeg, 'leg')">{{ getFatAssessment(data.bodyfatLeftLeg, 'leg') }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="marker right-leg" v-if="hasRightLegData">
              <div class="marker-dot" @mouseenter="showTooltip('rightLeg')" @mouseleave="hideTooltip"></div>
              <div class="marker-label">{{ $t('views.rtcf.bodyDetail.rightLeg') }}</div>
              <div class="enhanced-tooltip" v-show="activeTooltip === 'rightLeg'">
                <div class="tooltip-header">{{ $t('views.rtcf.bodyDetail.rightLegData') }}</div>
                <div class="tooltip-content">
                  <div v-if="data.sinewRightLeg" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.muscleMass') }}:</span>
                    <span class="item-value">{{ data.sinewRightLeg }}kg</span>
                    <span class="item-assessment" :class="getMuscleClass(data.sinewRightLeg, 'leg')">{{ getMuscleAssessment(data.sinewRightLeg, 'leg') }}</span>
                  </div>
                  <div v-if="data.bodyfatRightLeg" class="tooltip-item">
                    <span class="item-label">{{ $t('views.rtcf.bodyDetail.fatRate') }}:</span>
                    <span class="item-value">{{ data.bodyfatRightLeg }}%</span>
                    <span class="item-assessment" :class="getFatClass(data.bodyfatRightLeg, 'leg')">{{ getFatAssessment(data.bodyfatRightLeg, 'leg') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 右侧：体成分比例图表 -->
      <div class="composition-chart">
        <div class="chart-title">{{ $t('views.rtcf.bodyDetail.compositionRatioAnalysis') }}</div>
        <div class="chart-container" ref="pieChartContainer"></div>
        <div class="chart-legend" v-if="data.bodyFat || data.muscle || data.bone || data.water">
          <div class="legend-item" v-if="data.bodyFat">
            <div class="legend-color fat-color"></div>
            <div class="legend-text">
              <div class="legend-label">{{ $t('views.rtcf.bodyDetail.bodyFatRate') }}</div>
              <div class="legend-value">{{ data.bodyFat }}%</div>
              <div class="legend-assessment" :class="getBodyFatClass(data.bodyFat)">{{ getBodyFatAssessment(data.bodyFat) }}</div>
            </div>
          </div>
          <div class="legend-item" v-if="showMuscle()">
            <div class="legend-color muscle-color"></div>
            <div class="legend-text">
              <div class="legend-label">{{ $t('views.rtcf.bodyDetail.muscleMass') }}</div>
              <div class="legend-value">{{ data.muscle }}kg</div>
              <div class="legend-assessment" :class="getTotalMuscleClass(data.muscle)">{{ getTotalMuscleAssessment(data.muscle) }}</div>
            </div>
          </div>
          <div class="legend-item" v-if="data.bone">
            <div class="legend-color bone-color"></div>
            <div class="legend-text">
              <div class="legend-label">{{ $t('views.rtcf.bodyDetail.boneMass') }}</div>
              <div class="legend-value">{{ data.bone }}kg</div>
              <div class="legend-assessment" :class="getBoneClass(data.bone)">{{ getBoneAssessment(data.bone) }}</div>
            </div>
          </div>
          <div class="legend-item" v-if="data.water">
            <div class="legend-color water-color"></div>
            <div class="legend-text">
              <div class="legend-label">{{ $t('views.rtcf.bodyDetail.waterContent') }}</div>
              <div class="legend-value">{{ data.water }}%</div>
              <div class="legend-assessment" :class="getWaterClass(data.water)">{{ getWaterAssessment(data.water) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="key-metrics">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="metric-card">
            <div class="metric-title">{{ $t('views.rtcf.bodyDetail.heightWeight') }}</div>
            <div class="metric-content">
              <div class="metric-item" v-if="data.height">
                <span class="metric-label">身高</span>
                <span class="metric-value">{{ data.height }}<span class="metric-unit">cm</span></span>
              </div>
              <div class="metric-item" v-if="data.weight">
                <span class="metric-label">体重</span>
                <span class="metric-value">{{ data.weight }}<span class="metric-unit">kg</span></span>
              </div>
              <div class="metric-item" v-if="data.bmi">
                <span class="metric-label">BMI</span>
                <span class="metric-value" :class="getBmiClass(data.bmi)">{{ data.bmi }}</span>
              </div>
            </div>
          </div>
        </el-col>
        
        <el-col :span="8">
          <div class="metric-card">
            <div class="metric-title">{{ $t('views.rtcf.bodyDetail.bodyComposition') }}</div>
            <div class="metric-content">
              <div class="metric-item" v-if="data.bodyFat">
                <span class="metric-label">{{ $t('views.rtcf.bodyDetail.bodyFatRate') }}</span>
                <span class="metric-value" :class="getBodyFatClass(data.bodyFat)">{{ data.bodyFat }}<span class="metric-unit">%</span></span>
              </div>
              <div class="metric-item" v-if="showMuscle()">
                <span class="metric-label">{{ $t('views.rtcf.bodyDetail.muscleMass') }}</span>
                <span class="metric-value">{{ data.muscle }}<span class="metric-unit">kg</span></span>
              </div>
              <div class="metric-item" v-if="data.muscleRate">
                <span class="metric-label">{{ $t('views.rtcf.bodyDetail.muscleRate') }}</span>
                <span class="metric-value">{{ data.muscleRate }}<span class="metric-unit">%</span></span>
              </div>
            </div>
          </div>
        </el-col>
        
        <el-col :span="8">
          <div class="metric-card">
            <div class="metric-title">{{ $t('views.rtcf.bodyDetail.otherIndicators') }}</div>
            <div class="metric-content">
              <div class="metric-item" v-if="data.bone">
                <span class="metric-label">{{ $t('views.rtcf.bodyDetail.boneMass') }}</span>
                <span class="metric-value">{{ data.bone }}<span class="metric-unit">kg</span></span>
              </div>
              <div class="metric-item" v-if="data.water">
                <span class="metric-label">{{ $t('views.rtcf.bodyDetail.waterContent') }}</span>
                <span class="metric-value">{{ data.water }}<span class="metric-unit">%</span></span>
              </div>
              <div class="metric-item" v-if="data.protein">
                <span class="metric-label">{{ $t('views.rtcf.bodyDetail.protein') }}</span>
                <span class="metric-value">{{ data.protein }}<span class="metric-unit">kg</span></span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
      <!-- 移除重复的体成分比例图表，已在上方水平布局中添加 -->
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import * as echarts from 'echarts/core'
import { PieChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

import i18n from '@/language';

// 注册必须的组件
echarts.use([PieChart, TooltipComponent, LegendComponent, CanvasRenderer])

const props = defineProps({
  data: {
    type: Object,
    required: true
  },
  deviceType: {
    type: String,
    required: false,
    default: 'RTCF_MyScale'
  }
})

const activeTooltip = ref(null)
const pieChartContainer = ref(null)
let pieChart = null

// 计算属性：检查各部位是否有数据
const hasLeftArmData = computed(() => {
  return props.data.sinewLeftArm || props.data.bodyfatLeftArm
})

const hasRightArmData = computed(() => {
  return props.data.sinewRightArm || props.data.bodyfatRightArm
})

const hasTrunkData = computed(() => {
  return props.data.sinewTrunk || props.data.bodyfatTrunk || props.data.visfat
})

const hasLeftLegData = computed(() => {
  return props.data.sinewLeftLeg || props.data.bodyfatLeftLeg
})

const hasRightLegData = computed(() => {
  return props.data.sinewRightLeg || props.data.bodyfatRightLeg
})

// 显示/隐藏提示框
function showTooltip(part) {
  activeTooltip.value = part
}

function hideTooltip() {
  activeTooltip.value = null
}

// 是否展示肌肉量：RTCF_MyScale类型不存在肌肉量
function showMuscle() {
  return props.deviceType !== 'RTCF_MyScale' && props.data.muscle
}

// 根据BMI值获取对应的CSS类
function getBmiClass(bmi) {
  if (bmi < 18.5) return 'value-low'
  if (bmi > 24.9) return 'value-high'
  return 'value-normal'
}

// 根据体脂率获取对应的CSS类
function getBodyFatClass(bodyFat) {
  // 假设这是男性标准，实际应根据性别区分
  // 0 男 1 女
  if (props.data.gender == 0) {
    if (bodyFat < 10) return 'value-low'
    if (bodyFat > 20) return 'value-high'
  } else {
    if (bodyFat < 20) return 'value-low'
    if (bodyFat > 30) return 'value-high'
  }
  return 'value-normal'
}

// 根据体脂率获取评估结果
function getBodyFatAssessment(bodyFat) {
  if(props.data.gender == 0) {
    if (bodyFat < 10) return i18n.global.t('common.low')
    if (bodyFat > 20) return i18n.global.t('common.high')
  } else {
    if (bodyFat < 20) return i18n.global.t('common.low')
    if (bodyFat > 30) return i18n.global.t('common.high')
  }
  return i18n.global.t('common.normal')
}

// 根据部位肌肉量获取对应的CSS类
function getMuscleClass(muscle, part) {
  // 不同部位有不同的标准，这里简化处理
  let threshold = {
    arm: { low: 2, high: 4 },
    leg: { low: 5, high: 10 },
    trunk: { low: 10, high: 20 }
  }
  
  
  const standard = threshold[part] || { low: 5, high: 10 }

  if (muscle < standard.low) return 'value-low'
  if (muscle > standard.high) return 'value-high'
 
  return 'value-normal'
}

// 根据部位肌肉量获取评估结果
function getMuscleAssessment(muscle, part) {
  let threshold = {
    arm: { low: 2, high: 4 },
    leg: { low: 5, high: 10 },
    trunk: { low: 10, high: 20 }
  }
  
  const standard = threshold[part] || { low: 5, high: 10 }
  
  if (muscle < standard.low) return i18n.global.t('common.low')
  if (muscle > standard.high) return i18n.global.t('common.high')
  return i18n.global.t('common.normal')
}

// 根据部位脂肪率获取对应的CSS类
function getFatClass(fat, part) {
  // 不同部位有不同的标准，这里简化处理
  let threshold = {
    arm: { low: 10, high: 25 },
    leg: { low: 15, high: 30 },
    trunk: { low: 12, high: 28 }
  }
  
  const standard = threshold[part] || { low: 10, high: 25 }
  
  if (fat < standard.low) return 'value-low'
  if (fat > standard.high) return 'value-high'
  return 'value-normal'
}

// 根据部位脂肪率获取评估结果
function getFatAssessment(fat, part) {
  let threshold = {
    arm: { low: 10, high: 25 },
    leg: { low: 15, high: 30 },
    trunk: { low: 12, high: 28 }
  }
  
  const standard = threshold[part] || { low: 10, high: 25 }
  
  if (fat < standard.low) return i18n.global.t('common.low')
  if (fat > standard.high) return i18n.global.t('common.high')
  return i18n.global.t('common.normal')
}

// 根据内脏脂肪等级获取对应的CSS类
function getVisfatClass(visfat) {
  if (visfat < 5) return 'value-normal'
  if (visfat < 10) return 'value-medium'
  return 'value-high'
}

// 根据内脏脂肪等级获取评估结果
function getVisfatAssessment(visfat) {
  if (visfat < 5) return i18n.global.t('common.normal')
  if (visfat < 10) return i18n.global.t('common.abnormal')
  return i18n.global.t('common.dangerous')
}

// 根据总肌肉量获取对应的CSS类
function getTotalMuscleClass(muscle) {
  // 简化处理，实际应根据性别、身高等因素区分
  if (muscle < 25) return 'value-low'
  if (muscle > 40) return 'value-high'
  return 'value-normal'
}

// 根据总肌肉量获取评估结果
function getTotalMuscleAssessment(muscle) {
  if (muscle < 25) return i18n.global.t('common.low')
  if (muscle > 40) return i18n.global.t('common.high')
  return i18n.global.t('common.normal')
}

// 根据骨量获取对应的CSS类
function getBoneClass(bone) {
  if (bone < 2) return 'value-low'
  if (bone > 4) return 'value-high'
  return 'value-normal'
}

// 根据骨量获取评估结果
function getBoneAssessment(bone) {
  if (bone < 2) return i18n.global.t('common.low')
  if (bone > 4) return i18n.global.t('common.high')
  return i18n.global.t('common.normal')
}

// 根据水分获取对应的CSS类
function getWaterClass(water) {
  if (water < 50) return 'value-low'
  if (water > 65) return 'value-high'
  return 'value-normal'
}

// 根据水分获取评估结果
function getWaterAssessment(water) {
  if (water < 50) return i18n.global.t('common.low')
  if (water > 65) return i18n.global.t('common.high')
  return i18n.global.t('common.normal')
}

// 初始化饼图
function initPieChart() {
  if (!pieChartContainer.value) return
  
  pieChart = echarts.init(pieChartContainer.value)
  updatePieChart()
}

// 更新饼图数据
function updatePieChart() {
  if (!pieChart) return
  
  const { bodyFat, muscle, bone, water } = props.data
  const data = []
  
  if (bodyFat) data.push({ name: i18n.global.t('views.rtcf.bodyDetail.fatRate'), value: bodyFat })
  if (showMuscle()) data.push({ name: i18n.global.t('views.rtcf.bodyDetail.muscleMass'), value: muscle })
  if (bone) data.push({ name: i18n.global.t('views.rtcf.bodyDetail.boneMass'), value: bone })
  if (water) data.push({ name: i18n.global.t('views.rtcf.bodyDetail.waterContent'), value: water })

  const colors = []
  if (bodyFat) colors.push('#4285F4')
  if (showMuscle()) colors.push('#67c23a')
  if (bone) colors.push('#FAC858')
  if (water) colors.push('#f56c6c')
  
  const option = {
    color: colors, 
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 0,
      data: data.map(item => item.name)
    },
    series: [
      {
        name: '体成分',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: data
      }
    ]
  }
  
  pieChart.setOption(option)
}

// 监听数据变化，更新图表
watch(() => props.data, () => {
  if (pieChart) {
    updatePieChart()
  }
}, { deep: true })

onMounted(() => {
  initPieChart()
  
  // 响应窗口大小变化
  window.addEventListener('resize', () => {
    if (pieChart) {
      pieChart.resize()
    }
  })
})
</script>

<style scoped>
.body-composition-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
  background-color: #fff;
  border-radius: 8px;
}

/* 头部部分样式 */
.header-section {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.main-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
  margin-top: 0;
}

.subtitle {
  font-size: 14px;
  color: #606266;
  margin: 0;
}

.main-content-row {
  display: flex;
  flex-direction: row;
  width: 100%;
  margin-bottom: 20px;
  gap: 20px;
}

.human-body-visual {
  position: relative;
  width: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.visual-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 5px;
  color: #333;
  text-align: center;
}

.body-guide {
  font-size: 12px;
  color: #909399;
  margin-bottom: 15px;
  text-align: center;
}

.human-body-image {
  position: relative;
  width: 220px;
  height: 300px;
}

.body-outline {
  width: 100%;
  height: 100%;
}

.body-markers {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.marker {
  position: absolute;
  cursor: pointer;
}

.marker-dot {
  width: 14px;
  height: 14px;
  background-color: #409EFF;
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.3);
  transition: all 0.3s;
}

.marker-dot:hover {
  transform: scale(1.2);
  box-shadow: 0 0 0 4px rgba(64, 158, 255, 0.5);
}

.marker-label {
  position: absolute;
  font-size: 12px;
  color: #606266;
  white-space: nowrap;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
}

.enhanced-tooltip {
  position: absolute;
  background-color: rgba(0, 0, 0, 0.85);
  color: #fff;
  padding: 0;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  z-index: 10;
  width: 220px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.tooltip-header {
  background-color: #409EFF;
  color: white;
  padding: 6px 10px;
  font-weight: bold;
  font-size: 13px;
  text-align: center;
}

.tooltip-content {
  padding: 8px 12px;
}

.tooltip-item {
  margin-bottom: 6px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.tooltip-item:last-child {
  margin-bottom: 0;
}

.item-label {
  color: #e6e6e6;
  margin-right: 5px;
  width: 78px;
}

.item-value {
  font-weight: 600;
  color: white;
  margin-right: 5px;
}

.item-assessment {
  font-size: 11px;
  padding: 1px 4px;
  border-radius: 3px;
  margin-left: auto;
}

/* 各部位标记位置 */
.left-arm {
  top: 28%;
  left: 30%;
}

.right-arm {
  top: 28%;
  right: 30%;
}

.trunk {
  top: 38%;
  left: 50%;
  transform: translateX(-50%);
}

.left-leg {
  bottom: 22%;
  left: 38%;
}

.right-leg {
  bottom: 22%;
  right: 38%;
}

.enhanced-tooltip {
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 8px;
}

/* 关键指标卡片样式 */
.key-metrics {
  margin-top: 20px;
}

.metric-card {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 15px;
  height: 100%;
  transition: all 0.3s;
}

.metric-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.metric-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.metric-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.metric-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-label {
  color: #606266;
  font-size: 14px;
}

.metric-value {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.metric-unit {
  font-size: 12px;
  color: #909399;
  margin-left: 2px;
  font-weight: normal;
}

/* 值的状态颜色 */
.value-normal {
  color: #67c23a;
  background-color: rgba(103, 194, 58, 0.1);
}

.value-low {
  color: #e6a23c;
  background-color: rgba(230, 162, 60, 0.1);
}

.value-high {
  color: #f56c6c;
  background-color: rgba(245, 108, 108, 0.1);
}

.value-medium {
  color: #e6a23c;
  background-color: rgba(230, 162, 60, 0.1);
}

/* 体成分比例图表 */
.composition-chart {
  width: 50%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding: 10px;
  box-sizing: border-box;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 10px;
  color: #333;
  text-align: center;
}

.chart-container {
  height: 250px;
  width: 100%;
}

.chart-legend {
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 6px;
}

.legend-item {
  display: flex;
  align-items: center;
  padding: 5px 0;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  margin-right: 10px;
}

.fat-color {
  background-color: #4285F4;
}

.muscle-color {
  background-color: #67c23a;
}

.bone-color {
  background-color: #FAC858;
}

.water-color {
  background-color: #f56c6c;
}

.legend-text {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.legend-label {
  font-size: 14px;
  color: #606266;
}

.legend-value {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 10px;
}

.legend-assessment {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}
</style>