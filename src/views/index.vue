<template>
  <el-container class="app-container">
    <el-main>
      <el-row :gutter="20"> 
         <el-col :xs="24" :sm="12" :md="6">
           <MetricCardItem :label="$t('index.totalUsers')" :value="metrics.totalUsers" :icon="countUsers"/>
         </el-col>

          <el-col :xs="24" :sm="12" :md="6">
           <MetricCardItem :label="$t('index.newUsersToday')" :value="metrics.newUsersToday" :change="metrics.newUserChange" :icon="countUsersToday" bg-color="#00C0EF"/>
         </el-col>

          <el-col :xs="24" :sm="12" :md="6">
           <MetricCardItem :label="$t('index.totalCheckups')" :value="metrics.totalCheckups" :icon="countCheckups" bg-color="#00A65A"/>
         </el-col>

          <el-col :xs="24" :sm="12" :md="6">
           <MetricCardItem :label="$t('index.todayCheckups')" :value="metrics.todayCheckups" :change="metrics.newCheckupsChange" :icon="countCheckupsToday" bg-color="#F39C12"/>
         </el-col>
      </el-row>
      
      <!--统计趋势 & 异常统计分析 -->
      <el-row :gutter="20">
        <el-col :xs="24" :sm="24" :md="24">
          <el-card class="stats-trend-panel-card">
            <StatsTrendPanel :trend="newUserTrendData" :abnormalities="abnormalities" :height="250" :selected-range="newUserTrendDays" @range-change="onTrendRangeChange" @abnormal-days-change="onAbnormalDaysChange"/>
          </el-card>
        </el-col>
      </el-row>


      <!-- 关键指标 -->
      <el-row :gutter="20" class="metric-row" v-if="false">
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="metric-card total-users-card">
            <div class="card-content">
              <div class="metric-icon-wrapper"><el-icon class="metric-icon">
                  <User />
                </el-icon></div>
              <div class="metric-text">
                <div class="metric-label">{{ $t('index.totalUsers') }}</div>
                <div class="metric-value">
                  <count-up :end-val="metrics.totalUsers" :duration="2.5" :decimals="0" />
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="metric-card new-users-card">
            <div class="card-content">
              <div class="metric-icon-wrapper"><el-icon class="metric-icon">
                  <UserFilled />
                </el-icon></div>
              <div class="metric-text">
                <div class="metric-label">{{ $t('index.newUsersToday') }}</div>
                <div class="metric-value">
                  <count-up :end-val="metrics.newUsersToday" :duration="2.5" :decimals="0" />
                </div>
                <div class="metric-change" :class="metrics.newUserChange >= 0 ? 'positive' : 'negative'">
                  {{ $t('index.comparedToYesterday') }} {{ metrics.newUserChange >= 0 ? '+' : '' }}<count-up
                    :end-val="parseFloat(metrics.newUserChange)" :duration="2.5" :decimals="2" />%
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="metric-card total-checkups-card">
            <div class="card-content">
              <div class="metric-icon-wrapper"><el-icon class="metric-icon">
                  <Files />
                </el-icon></div>
              <div class="metric-text">
                <div class="metric-label">{{ $t('index.totalCheckups') }}</div>
                <div class="metric-value">
                  <count-up :end-val="metrics.totalCheckups" :duration="2.5" :decimals="0" />
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="metric-card today-checkups-card">
            <div class="card-content">
              <div class="metric-icon-wrapper"><el-icon class="metric-icon">
                  <Calendar />
                </el-icon></div>
              <div class="metric-text">
                <div class="metric-label">{{ $t('index.todayCheckups') }}</div>
                <div class="metric-value">
                  <count-up :end-val="metrics.todayCheckups" :duration="2.5" :decimals="0" />
                </div>
                <div class="metric-change" :class="metrics.newCheckupsChange >= 0 ? 'positive' : 'negative'">
                  {{ $t('index.comparedToYesterday') }} {{ metrics.newCheckupsChange >= 0 ? '+' : '' }}<count-up
                    :end-val="parseFloat(metrics.newCheckupsChange)" :duration="2.5" :decimals="2" />%
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 图表展示 -->
      <el-row :gutter="20">
        <el-col :xs="24" :sm="124" :md="8">
          <el-card>
            <template #header>{{ $t('index.genderDistribution') }}</template>
            <div ref="genderChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="24" :md="8">
          <el-card>
            <template #header>{{ $t('index.ageDistribution') }}</template>
            <div ref="ageChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="24" :md="8">
          <el-card>
            <template #header>
              <div class="card-header-with-filter">
                <span>{{ $t('index.checkupItemProportion') }}</span>
                <el-radio-group v-model="itemChartDateRange" size="small" @change="handleItemChartDateChange">
                  <el-radio-button label="1">{{ $t('index.oneMonth') }}</el-radio-button>
                  <el-radio-button label="3">{{ $t('index.threeMonths') }}</el-radio-button>
                  <el-radio-button label="6">{{ $t('index.halfYear') }}</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div ref="itemChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 三高统计 -->
      <el-card>
        <template #header>
          <div class="card-header-with-note">
            <span>{{ $t('index.highRiskCrowdStats') }}</span>
            <span class="high-risk-note-inline">
              {{ $t('index.highRiskNote') }}
            </span>
          </div>
        </template>
        <el-table :data="highRiskStats" class="high-risk-table" style="width: 100%">
          <el-table-column prop="name" :label="$t('index.indicator')">
            <template #default="scope">
              <div class="indicator-cell">
                <img :src="getHighRiskIcon(scope.row.name)" class="indicator-icon" />
                <span class="indicator-name">{{ scope.row.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="count" :label="$t('index.count')">
            <template #default="scope">
              <span class="count-value">{{ scope.row.count }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="percentage" :label="$t('index.proportionPercentage')">
            <template #default="scope">
              <span class="percentage-value">{{ scope.row.percentage }}%</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 其他统计信息 -->


    </el-main>
  </el-container>
</template>

<script setup name="Index">
import countCheckups from '@/assets/images/count_checkups.svg';
import countCheckupsToday from '@/assets/images/count_checkups_today.svg';
import countUsers from '@/assets/images/count_users.svg';
import countUsersToday from '@/assets/images/count_users_today.svg';
import * as echarts from 'echarts';
import { onMounted, onUnmounted, ref } from 'vue';

import MetricCardItem from '@/components/MetricCardItem';
import StatsTrendPanel from '@/components/StatsTrendPanel.vue';

import i18n from '@/language';

// 引入CountUp组件
import CountUp from './components/CountUp.vue';

// 引入Element Plus图标
import { Calendar, Files, User, UserFilled } from '@element-plus/icons-vue';

import { getUserAgeStatistics, getUserCheckupCountStatistics, getUserCheckupStatistics, getUserExceptionCheckupStatistics, getUserGenderStatistics, getUserHealthsStatistics, getUserHighRiskStatistics, getUserNewUserStatistics } from '@/api/health/user_healths_statistics';

// 体检项目图表日期范围选择
const itemChartDateRange = ref(1)

const metrics = ref({
  totalUsers: 0,
  newUsersToday: 0,
  newUserChange: 0, // Positive percentage
  totalCheckups: 0,
  todayCheckups: 0,
  newCheckupsChange: 0, // Positive percentage
});

const highRiskStats = ref([
  { name: i18n.global.t('health.hypertension'), count: 0, percentage: 0 },
  { name: i18n.global.t('health.hyperlipidemia'), count: 0, percentage: 0 },
  { name: i18n.global.t('health.hyperglycemia'), count: 0, percentage: 0 },
]);

const newUserTrendDays = ref("7")
const newUserTrendData = ref({ labels: [], data: [], name: i18n.global.t('index.newUsers'), color: '#FF9F40' })

const emptyAbnormalities = [
  { key: 'bp', label: i18n.global.t('health.hypertension'), count: 0, total: 0, color: '#F56C6C' },
  { key: 'bf', label: i18n.global.t('health.hyperlipidemia'), count: 0, total: 0, color: '#E6A23C' },
  { key: 'bs', label: i18n.global.t('health.hyperglycemia'), count: 0, total: 0, color: '#409EFF' }
]
const abnormalities = ref(emptyAbnormalities)

function onTrendRangeChange(days) {
  newUserTrendDays.value = days
  getNewUserStatistics(parseInt(days))
}

function onAbnormalDaysChange(days) {
  getExceptionCheckupStatistics(parseInt(days))
}

const ageChartData = ref(
  [0, 0, 0, 0, 0, 0]
)

const genderChartData = ref(
  [
    { value: 0, name: i18n.global.t('index.male') },
    { value: 0, name: i18n.global.t('index.female') },
    { value: 0, name: i18n.global.t('index.unknown') }
  ]
)

let genderChart = null
let ageChart = null
let itemChart = null

const genderChartRef = ref(null)
const ageChartRef = ref(null)
const itemChartRef = ref(null)

const checkupPercentageDefaultData = [
  { value: 0, name: i18n.global.t('index.bloodFatLabel')},
  { value: 0, name: i18n.global.t('index.bloodOxygenLabel')},
  { value: 0, name: i18n.global.t('index.bloodPressureLabel')},
  { value: 0, name: i18n.global.t('index.bodyTemperatureLabel')},
  { value: 0, name: i18n.global.t('index.urineRoutineLabel')},
  { value: 0, name: i18n.global.t('index.visionLabel')},
  { value: 0, name: i18n.global.t('index.waistHipRatioLabel')},
  { value: 0, name: i18n.global.t('index.bodyCompositionLabel')},
  { value: 0, name: i18n.global.t('index.hemoglobinLabel')},
  { value: 0, name: i18n.global.t('index.bloodSugarLabel')},
  { value: 0, name: i18n.global.t('index.uricAcidLabel')},
  { value: 0, name: i18n.global.t('index.cholesterolLabel')},
  { value: 0, name: i18n.global.t('index.ecgLabel')},
  { value: 0, name: i18n.global.t('index.scl90Label')},
  { value: 0, name: i18n.global.t('index.tcmConstitutionLabel')},
];

import hyperglycemia_icon from '@/assets/images/hyperglycemia_icon.svg';
import hyperlipidemia_icon from '@/assets/images/hyperlipidemia_icon.svg';
import hypertension_icon from '@/assets/images/hypertension_icon.svg';

const getHighRiskIcon = (name) => {
  // 根据名称返回对应的图标路径
  if (name === i18n.global.t('health.hypertension')) {
    return hypertension_icon;
  } else if (name === i18n.global.t('health.hyperlipidemia')) {
    return hyperlipidemia_icon;
  } else if (name === i18n.global.t('health.hyperglycemia')) {
    return hyperglycemia_icon;
  }
  return '';
};

const initCharts = () => {
  // 性别分布图
  genderChart = echarts.init(genderChartRef.value)
  genderChart.setOption({
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'horizontal',
      bottom: 'bottom',
      textStyle: {
        color: '#333'
      }
    },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'], // 调整内外半径，形成环形图
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        position: 'outside', // 在环形图外部显示标签
        formatter: '{b}: {d}%', // 显示名称和百分比
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 20,
          fontWeight: 'bold'
        }
      },
      labelLine: {
        show: true, 
        length: 10, 
        length2: 10,
        smooth: true 
      },
      data: genderChartData.value,
      // 自定义颜色，更符合医疗风格
      color: ['#409EFF', '#F56C6C', '#909399'] // 蓝色、红色、灰色
    }]
  })

  // 年龄分布图
  ageChart = echarts.init(ageChartRef.value)
  ageChart.setOption({
    tooltip: {
      trigger: 'axis',
      formatter: function (params) {
        return params[0].name + ': ' + params[0].value + ' ' + i18n.global.t('index.peopleUnit');
      }
    },
    grid: {
      left: '2%',
      right: '2%',
      top: '5%',
      bottom: '2%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['0-18', '19-30', '31-45', '46-60', '61-75', '75+']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}',
        margin: 16  // 增加标签与轴线的距离
      }
    },
    series: [{
      data: ageChartData.value,
      type: 'bar',
      barWidth: '40%', // 调整柱子宽度
      itemStyle: {
        borderRadius: [5, 5, 0, 0], // 柱子顶部圆角
        // 使用回调函数为每个柱子设置不同的颜色
        color: function(params) {
          // 为每个年龄段定义不同的颜色
          const colorList = [
            '#409EFF', // 蓝色 - 0-18岁
            '#67C23A', // 绿色 - 19-30岁
            '#E6A23C', // 橙色 - 31-45岁
            '#F56C6C', // 红色 - 46-60岁
            '#909399', // 灰色 - 61-75岁
            '#9966CC'  // 紫色 - 75+岁
          ];
          return colorList[params.dataIndex];
        },
        borderWidth: 1,
        borderColor: function(params) {
          // 边框颜色略深于填充色
          const borderColorList = [
            '#3a8ee6', // 深蓝色
            '#5daf34', // 深绿色
            '#d48d35', // 深橙色
            '#e05f5f', // 深红色
            '#82848a', // 深灰色
            '#8a5cb8'  // 深紫色
          ];
          return borderColorList[params.dataIndex];
        }
      },
      emphasis: {
        itemStyle: {
          // 高亮时颜色更亮
          color: function(params) {
            const highlightColorList = [
              '#66b1ff', // 亮蓝色
              '#85ce61', // 亮绿色
              '#ebb563', // 亮橙色
              '#f78989', // 亮红色
              '#a6a9ad', // 亮灰色
              '#b68ce6'  // 亮紫色
            ];
            return highlightColorList[params.dataIndex];
          }
        }
      },
      showBackground: true,
      backgroundStyle: {
        color: 'rgba(180, 180, 180, 0.1)' // 更柔和的背景色
      }
    }],
    xAxis: {
      type: 'category',
      data: ['0-18', '19-30', '31-45', '46-60', '61-75', '75+'],
      axisLabel: {
        color: '#606266' // X轴标签颜色
      },
      axisLine: {
        lineStyle: {
          color: '#DCDFE6' // X轴线颜色
        }
      },
      splitLine: {
        show: false // 隐藏X轴网格线
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}',
        margin: 16,
        color: '#606266' // Y轴标签颜色
      },
      axisLine: {
        lineStyle: {
          color: '#DCDFE6' // Y轴线颜色
        }
      },
      splitLine: {
        lineStyle: {
          type: 'dashed', // Y轴网格线虚线
          color: '#EBEEF5' // Y轴网格线颜色
        }
      }
    }
  })

  // 热门体检项目图
  itemChart = echarts.init(itemChartRef.value)

  itemChart.setOption({
    title: {
      text: '',
      left: 'center',
      bottom: '0',
      textStyle: {
        color: '#606266',
        fontSize: 16,
        fontWeight: 'normal'
      }
    },
    tooltip: {
      trigger: 'item',
        formatter: function (params) {
          // 显示项目名称和百分比
          return params.name + '：' + params.data.value + '人'
        },
    },
    series: [{
      name: '体检项目占比',
      type: 'pie',
      radius: '55%',
      center: ['50%', '50%'],
      label: {
        show: true,
        position: 'outside',
        formatter: function (params) {
          // 显示项目名称和百分比
          return params.name+ '\n' + params.percent +'%'
        },
        color: '#333',
        fontSize: 10,
        fontWeight: 'bold',
        lineHeight: 12,
        alignTo: 'labelLine',
        distanceToLabelLine: 3,
      
        padding: [2, 4],
        borderRadius: 2
      },
      labelLine: {
        show: true,
        length: 25,
        length2: 20,
        smooth: true,
        lineStyle: {
          width: 1,
          type: 'solid'
        }
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      data: checkupPercentageDefaultData
    }]
  })
}

// 监听窗口大小变化
const handleResize = () => {
  genderChart?.resize()
  ageChart?.resize()
  itemChart?.resize()
}

function getHealthsStatistics() {
  getUserHealthsStatistics().then(res => {
    const statistics = res.data
    metrics.value.totalUsers = statistics.userCount

    const todayNewUserCount = statistics.todayNewUserCount
    const yesterdayNewUserCount = statistics.yesterdayNewUserCount
    metrics.value.newUsersToday = todayNewUserCount

    // 计算新增用户百分比
    if (todayNewUserCount === 0 || yesterdayNewUserCount === 0) {
      metrics.value.newUserChange = 0
    } else {
      const change = (todayNewUserCount - yesterdayNewUserCount) / yesterdayNewUserCount * 100
      metrics.value.newUserChange = change.toFixed(2)
    }
  })
}

function getCheckupCountStatistics() {
  getUserCheckupCountStatistics().then(res => {
    const statistics = res.data
    metrics.value.totalCheckups = statistics.medicalCount
    const todayCheckups = statistics.todayNewMedicalCount
    const yesterdayCheckups = statistics.yesterdayNewMedicalCount
    metrics.value.todayCheckups = todayCheckups
    // 计算新增体检百分比
    if (todayCheckups === 0 || yesterdayCheckups === 0) {
      metrics.value.newCheckupsChange = 0
    } else {
      const change = (todayCheckups - yesterdayCheckups) / yesterdayCheckups * 100
      metrics.value.newCheckupsChange = change ? parseFloat(change.toFixed(2)) : 0;
    }

  })
}

function getAgeStatistics() {
  getUserAgeStatistics().then(res => {
    const statistics = res.data
    const age0_18 = statistics.age0_18
    const age19_30 = statistics.age19_30
    const age31_45 = statistics.age31_45
    const age46_60 = statistics.age46_60
    const age61_75 = statistics.age61_75
    const age75Plus = statistics.age75Plus

    ageChartData.value = [age0_18, age19_30, age31_45, age46_60, age61_75, age75Plus]
    if (ageChart) {
      ageChart.setOption({
        series: [{
          data: ageChartData.value
        }]
      })
    }
  })
}

function getGenderStatistics() {
  getUserGenderStatistics().then(res => {
    const statistics = res.data
    const maleCount = statistics.maleCount
    const femaleCount = statistics.femaleCount
    const unknownCount = statistics.unknownCount
    if (genderChart) {
      genderChart.setOption({
        series: [{
          data: [
            { value: maleCount, name: i18n.global.t('index.male') },
            { value: femaleCount, name: i18n.global.t('index.female') },
            { value: unknownCount, name: i18n.global.t('index.unknown') }
          ]
        }]
      })
    }
  })
}

// 处理体检项目图表日期范围变化
function handleItemChartDateChange(value) {
  getCheckupStatistics(parseInt(value))
}

function getCheckupStatistics(range) {
  getUserCheckupStatistics(range).then(res => {
    const statistics = res.data
    const totalCount = statistics.checkupCount
    if (totalCount === 0) {
      itemChart.setOption({
        title: {
          text: i18n.global.t('index.noData')
        },
        series: [{
          data: checkupPercentageDefaultData
        }]
      })
      return
    }

    const newItemData = [
      { value: statistics.bfCount, name: i18n.global.t('index.bloodFatLabel')}, // 血脂
      { value: statistics.boCount, name: i18n.global.t('index.bloodOxygenLabel')},// 血氧
      { value: statistics.bpCount, name: i18n.global.t('index.bloodPressureLabel')}, // 血压
      { value: statistics.ahCount, name: i18n.global.t('index.bodyTemperatureLabel')}, // 体温
      { value: statistics.ueCount, name: i18n.global.t('index.urineRoutineLabel')}, // 尿常规
      { value: statistics.visionCount, name: i18n.global.t('index.visionLabel')}, // 视力
      { value: statistics.waistCount, name: i18n.global.t('index.waistHipRatioLabel')}, // 腰臀比
      { value: statistics.rtcfCount, name: i18n.global.t('index.bodyCompositionLabel')}, // 人体成分
      { value: statistics.xhdbCount, name: i18n.global.t('index.hemoglobinLabel')}, // 血红蛋白
      { value: statistics.bgCount, name: i18n.global.t('index.bloodSugarLabel')}, // 血糖
      { value: statistics.uaCount, name: i18n.global.t('index.uricAcidLabel')}, // 尿酸
      { value: statistics.choCount, name: i18n.global.t('index.cholesterolLabel')}, // 胆固醇
      { value: statistics.ecgCount, name: i18n.global.t('index.ecgLabel')}, // 心电图
      { value: statistics.scl90Count, name: i18n.global.t('index.scl90Label')}, // scal90
      { value: statistics.zytzbsCount, name: i18n.global.t('index.tcmConstitutionLabel')}, // 中医体质辨识
      { value: statistics.mediaDiagnosisCount, name: i18n.global.t('route.diagnosis')}, // 望颜观舌
    ];
    if (itemChart) {
      itemChart.setOption({
        title: {
          text: ''
        },
        series: [{
          data: newItemData.filter((item)=>item.value > 0)
        }]
      });
    }
  })
}

function getHighRiskStatistics() {
  getUserHighRiskStatistics().then(res => {
    const statistics = res.data
    const hypertensionPercentage = (statistics.hypertensionCount / statistics.totalUserCount * 100).toFixed(2)
    const hyperlipidemiaPercentage = (statistics.hyperlipidemiaCount / statistics.totalUserCount * 100).toFixed(2)
    const hyperglycemiaPercentage = (statistics.hyperglycemiaCount / statistics.totalUserCount * 100).toFixed(2)
    highRiskStats.value = [
      { name: i18n.global.t('health.hypertension'), count: statistics.hypertensionCount, percentage: hypertensionPercentage },
      { name: i18n.global.t('health.hyperlipidemia'), count: statistics.hyperlipidemiaCount, percentage: hyperlipidemiaPercentage },
      { name: i18n.global.t('health.hyperglycemia'), count: statistics.hyperglycemiaCount, percentage: hyperglycemiaPercentage },
    ]
  })
}

function getNewUserStatistics(days = 7) {
  const data = { days: days }
  getUserNewUserStatistics(data).then(res => { 
    const labels = []
    const seriesNewUsers = []
    res.data.forEach(item => {
      labels.push(item.dateValue)
      seriesNewUsers.push(item.countValue)
    })
    newUserTrendData.value = { labels, data: seriesNewUsers, name: i18n.global.t('index.newUsers'), color: '#FF9F40' }
  })
}

function getExceptionCheckupStatistics(days = 7) {
  const data = { 
    days: days,
    checkTypes: ['BP', 'BF', 'BG']
   }
  getUserExceptionCheckupStatistics(data).then(res => { 
    const statistics = []
    res.data.forEach(item => {
      if(item.checkType === 'BP') {
        statistics.push(
          { key: 'bp', label: i18n.global.t('health.hypertension'), count: item.exceptionCount || 0, total: item.total, color: '#F56C6C' },
        )
      }
      if(item.checkType === 'BF') {
        statistics.push(
          { key: 'bf', label: i18n.global.t('health.hyperlipidemia'), count: item.exceptionCount || 0, total: item.total, color: '#F56C6C' },
        )
      }
      if(item.checkType === 'BG') {
        statistics.push(
          { key: 'bs', label: i18n.global.t('health.hyperglycemia'), count: item.exceptionCount || 0, total: item.total, color: '#F56C6C' },
        )
      }
    })

    if (statistics.length > 0){
      abnormalities.value = statistics
    } else {
      abnormalities.value = emptyAbnormalities
    }
  })
}

getHealthsStatistics()
getCheckupCountStatistics()
getAgeStatistics()
getGenderStatistics()
// 默认1月
getCheckupStatistics(1)
getHighRiskStatistics()

getNewUserStatistics()
getExceptionCheckupStatistics()

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  genderChart?.dispose()
  ageChart?.dispose()
  itemChart?.dispose()
})
</script>

<style scoped>

.app-container {
  padding: 0px 0px;
}

:deep(.stats-trend-panel-card .el-card__body)  {
  padding: 15px 20px 0px 20px !important;
}

.card-header-with-filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.card-header-with-filter .el-radio-group {
  margin-left: 10px;
}

.card-header-with-note {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
}

.high-risk-note-inline {
  font-size: 0.8em;
  color: #909399;
  margin-left: 15px;
}

.el-card {
  margin-bottom: 20px;
}

.metric-row {
  margin-bottom: 0px;
}

.metric-row .el-col {
  margin-bottom: 20px;
  height: 100%;
}

.metric-card {
  height: 120px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  color: #fff;
  /* 统一文字颜色为白色 */
}

.metric-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
}

.card-content {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 20px;
  /* 调整内边距 */
}

.metric-icon-wrapper {
  width: 80px;
  /* 图标区域宽度 */
  height: 80px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20px;
  /* 图标与文字内容的间距 */
  background-color: rgba(255, 255, 255, 0.2);
  /* 图标背景半透明白色 */
}

.metric-icon {
  font-size: 40px;
  color: #fff;
  /* 图标颜色为白色 */
}

.metric-text {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.metric-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 5px;
}

.metric-label {
  font-size: 16px;
  margin-bottom: 5px;
  font-weight: bold;
}

.metric-change {
  font-size: 14px;
}

.metric-change.positive {
  color: #a7e6a7;
  /* 调整为更亮的绿色 */
}

.metric-change.negative {
  color: #ff9999;
  /* 调整为更亮的红色 */
}

/* 各个卡片的背景色 */
.total-users-card {
  background: #2193b0;  /* fallback for old browsers */
  background: -webkit-linear-gradient(to right, #6dd5ed, #2193b0);  /* Chrome 10-25, Safari 5.1-6 */
  background: linear-gradient(to right, #6dd5ed, #2193b0); /* W3C, IE 10+/ Edge, Firefox 16+, Chrome 26+, Opera 12+, Safari 7+ */
}

.new-users-card {
  background: #59C173;  /* fallback for old browsers */
  background: -webkit-linear-gradient(to right, #5D26C1, #a17fe0);  /* Chrome 10-25, Safari 5.1-6 */
  background: linear-gradient(to right, #5D26C1, #a17fe0); /* W3C, IE 10+/ Edge, Firefox 16+, Chrome 26+, Opera 12+, Safari 7+ */
}

.total-checkups-card {
  background: #ffe259;  /* fallback for old browsers */
  background: -webkit-linear-gradient(to right, #ffa751, #ffe259);  /* Chrome 10-25, Safari 5.1-6 */
  background: linear-gradient(to right, #ffa751, #ffe259); /* W3C, IE 10+/ Edge, Firefox 16+, Chrome 26+, Opera 12+, Safari 7+ */
}

.today-checkups-card {
  background: #3CA55C;  /* fallback for old browsers */
  background: -webkit-linear-gradient(to right, #B5AC49, #3CA55C);  /* Chrome 10-25, Safari 5.1-6 */
  background: linear-gradient(to right, #B5AC49, #3CA55C); /* W3C, IE 10+/ Edge, Firefox 16+, Chrome 26+, Opera 12+, Safari 7+ */
}

.chart-container {
  position: relative;
  height: 270px;
  width: 100%;
}

.el-table th,
.el-table td {
  text-align: center;
}

.high-risk-note {
  font-size: 0.85em;
  color: #909399;
  margin-bottom: 10px;
  padding: 0 20px;
  /* 与卡片内容对齐 */
}
.high-risk-table {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden; /* Ensures border-radius applies to children */
}

.high-risk-table .el-table__header-wrapper th {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: bold;
}

.high-risk-table .el-table__row {
  transition: background-color 0.25s ease;
}

.high-risk-table .el-table__row:hover {
  background-color: #f9f9f9;
}

.indicator-cell {
  display: flex;
  align-items: center;
}

.indicator-icon {
  width: 20px;
  height: 20px;
  margin-right: 8px;
  /* 可以根据实际图标颜色调整滤镜，使其与主题色协调 */
  /* filter: invert(40%) sepia(80%) saturate(1500%) hue-rotate(180deg) brightness(90%) contrast(90%); */
}

.indicator-name {
  font-weight: bold;
  color: #303133; /* 深色文字，突出显示 */
}

.count-value {
  font-weight: bold;
  color: #409eff; /* Element Plus 主题蓝 */
}

.percentage-value {
  font-weight: bold;
  color: #67c23a; /* Element Plus 成功绿 */
}

/* 调整卡片内边距，使表格与卡片边缘有适当距离 */
.el-card__body {
  padding: 20px;
}

.high-risk-note-inline {
  margin-left: 10px;
  font-size: 13px;
  color: #909399; /* 柔和的灰色系文本 */
}

</style>
