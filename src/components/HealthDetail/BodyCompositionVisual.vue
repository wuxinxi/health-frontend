<template>
  <div class="body-composition-container">
    <div class="main-content-row">
      <!-- 左侧：人体模型图 -->
      <div class="human-body-visual">
        <div class="human-body-image">
          <img src="@/assets/images/body-bf.svg" alt="人体轮廓" class="body-outline" />
          
          <!-- 各部位指标标记 -->
          <div class="body-markers">
            <div class="marker left-arm" v-if="hasLeftArmData">
              <div class="marker-dot" @mouseenter="showTooltip('leftArm')" @mouseleave="hideTooltip"></div>
              <div class="marker-tooltip" v-show="activeTooltip === 'leftArm'">
                <div v-if="data.sinewLeftArm">左臂肌肉: {{ data.sinewLeftArm }}kg</div>
                <div v-if="data.bodyfatLeftArm">左臂脂肪: {{ data.bodyfatLeftArm }}%</div>
              </div>
            </div>
            
            <div class="marker right-arm" v-if="hasRightArmData">
              <div class="marker-dot" @mouseenter="showTooltip('rightArm')" @mouseleave="hideTooltip"></div>
              <div class="marker-tooltip" v-show="activeTooltip === 'rightArm'">
                <div v-if="data.sinewRightArm">右臂肌肉: {{ data.sinewRightArm }}kg</div>
                <div v-if="data.bodyfatRightArm">右臂脂肪: {{ data.bodyfatRightArm }}%</div>
              </div>
            </div>
            
            <div class="marker trunk" v-if="hasTrunkData">
              <div class="marker-dot" @mouseenter="showTooltip('trunk')" @mouseleave="hideTooltip"></div>
              <div class="marker-tooltip" v-show="activeTooltip === 'trunk'">
                <div v-if="data.sinewTrunk">躯干肌肉: {{ data.sinewTrunk }}kg</div>
                <div v-if="data.bodyfatTrunk">躯干脂肪: {{ data.bodyfatTrunk }}%</div>
                <div v-if="data.visfat">内脏脂肪等级: {{ data.visfat }}</div>
              </div>
            </div>
            
            <div class="marker left-leg" v-if="hasLeftLegData">
              <div class="marker-dot" @mouseenter="showTooltip('leftLeg')" @mouseleave="hideTooltip"></div>
              <div class="marker-tooltip" v-show="activeTooltip === 'leftLeg'">
                <div v-if="data.sinewLeftLeg">左腿肌肉: {{ data.sinewLeftLeg }}kg</div>
                <div v-if="data.bodyfatLeftLeg">左腿脂肪: {{ data.bodyfatLeftLeg }}%</div>
              </div>
            </div>
            
            <div class="marker right-leg" v-if="hasRightLegData">
              <div class="marker-dot" @mouseenter="showTooltip('rightLeg')" @mouseleave="hideTooltip"></div>
              <div class="marker-tooltip" v-show="activeTooltip === 'rightLeg'">
                <div v-if="data.sinewRightLeg">右腿肌肉: {{ data.sinewRightLeg }}kg</div>
                <div v-if="data.bodyfatRightLeg">右腿脂肪: {{ data.bodyfatRightLeg }}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 右侧：体成分比例图表 -->
      <div class="composition-chart">
        <div class="chart-title">体成分比例</div>
        <div class="chart-container" ref="pieChartContainer"></div>
      </div>
    </div>
    
    <div class="key-metrics">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="metric-card">
            <div class="metric-title">身高体重</div>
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
            <div class="metric-title">身体成分</div>
            <div class="metric-content">
              <div class="metric-item" v-if="data.bodyFat">
                <span class="metric-label">体脂率</span>
                <span class="metric-value" :class="getBodyFatClass(data.bodyFat)">{{ data.bodyFat }}<span class="metric-unit">%</span></span>
              </div>
              <div class="metric-item" v-if="data.muscle">
                <span class="metric-label">肌肉量</span>
                <span class="metric-value">{{ data.muscle }}<span class="metric-unit">kg</span></span>
              </div>
              <div class="metric-item" v-if="data.muscleRate">
                <span class="metric-label">肌肉率</span>
                <span class="metric-value">{{ data.muscleRate }}<span class="metric-unit">%</span></span>
              </div>
            </div>
          </div>
        </el-col>
        
        <el-col :span="8">
          <div class="metric-card">
            <div class="metric-title">其他指标</div>
            <div class="metric-content">
              <div class="metric-item" v-if="data.bone">
                <span class="metric-label">骨量</span>
                <span class="metric-value">{{ data.bone }}<span class="metric-unit">kg</span></span>
              </div>
              <div class="metric-item" v-if="data.water">
                <span class="metric-label">体内水分</span>
                <span class="metric-value">{{ data.water }}<span class="metric-unit">%</span></span>
              </div>
              <div class="metric-item" v-if="data.protein">
                <span class="metric-label">蛋白质</span>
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

// 注册必须的组件
echarts.use([PieChart, TooltipComponent, LegendComponent, CanvasRenderer])

const props = defineProps({
  data: {
    type: Object,
    required: true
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

// 根据BMI值获取对应的CSS类
function getBmiClass(bmi) {
  if (bmi < 18.5) return 'value-low'
  if (bmi > 24.9) return 'value-high'
  return 'value-normal'
}

// 根据体脂率获取对应的CSS类
function getBodyFatClass(bodyFat) {
  // 假设这是男性标准，实际应根据性别区分
  if (bodyFat < 10) return 'value-low'
  if (bodyFat > 20) return 'value-high'
  return 'value-normal'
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
  
  if (bodyFat) data.push({ name: '脂肪', value: bodyFat })
  if (muscle) data.push({ name: '肌肉', value: muscle })
  if (bone) data.push({ name: '骨量', value: bone })
  if (water) data.push({ name: '水分', value: water })
  
  const option = {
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
  justify-content: center;
}

.human-body-image {
  position: relative;
  width: 200px;
  height: 200px;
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
  width: 12px;
  height: 12px;
  background-color: #409EFF;
  border-radius: 50%;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.3);
  transition: all 0.3s;
}

.marker-dot:hover {
  transform: scale(1.2);
  box-shadow: 0 0 0 4px rgba(64, 158, 255, 0.5);
}

.marker-tooltip {
  position: absolute;
  background-color: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  z-index: 10;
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

.marker-tooltip {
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
}

.value-low {
  color: #e6a23c;
}

.value-high {
  color: #f56c6c;
}

/* 体成分比例图表 */
.composition-chart {
  width: 50%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 10px;
  color: #333;
  text-align: center;
}

.chart-container {
  height: 300px;
  width: 100%;
}
</style>