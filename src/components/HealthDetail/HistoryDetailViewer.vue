<template>
  <div class="report-container">
    <!-- 左侧：最近一次体检详情 -->
    <div class="latest-details">
      <div class="latest-details-header">
        <h4>{{ $t('common.lastDetail') }}</h4>
        <el-button type="primary" size="small" @click="handleDetail">{{ $t('common.viewDetail') }}</el-button>
      </div>
    
      <el-descriptions :column="itemColumns" border class="details-descriptions">
        <el-descriptions-item
          v-for="item in descriptionItems"
          :key="item.label"
          :label="item.label"
        >
          {{ item.value }} {{ item.unit }}
        </el-descriptions-item>
      </el-descriptions>
      <AiSuggestionViewer v-if="aiSuggestion && aiSuggestion.trim()" :aiSuggestion="aiSuggestion" :maxHeight="aiSuggestionMaxHeight" :maxLines="-1"
        :allow-images="aiSuggestionAllowImages"/>
    </div>

    <!-- 右侧：历史趋势 -->
    <div class="trend-chart" v-if="showChart">
      <h4>{{ $t('route.history') }}</h4>
      <TrendCard :chart-data="chartData" :default-type="chartType"/>
    </div>
    <div class="trend-chart" v-else v-if="showCustomSlot">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { getCheckupDetailPath } from '@/config/checkupRoutes';
import i18n from '@/language';
import { ElDescriptions, ElDescriptionsItem } from 'element-plus';
import AiSuggestionViewer from './AiSuggestionViewer.vue';
import TrendCard from './TrendCard.vue';
const { proxy } = getCurrentInstance();

const props = defineProps({
  itemColumns: {
    type: Number,
    default: 1,
  },
  descriptionItems: {
    type: Array,
    default: () => [],
  },
  latestData: {
    type: Object,
    default: () => ({}),
  },
  aiSuggestion: {
    type: String,
    default: '',
  },
  aiSuggestionMaxHeight: {
    type: String,
    default: '130px',
  },
  aiSuggestionAllowImages: {
    type: Boolean,
    default: true,
  },
  chartData: {
    type: Object,
    default: () => ({}),
  },
  chartType: {
    type: String,
    default: 'line',
  },
  // 控制是否显示图表
  showChart: {
    type: Boolean,
    default: true,
  },
  // 是否显示自定义插槽
  showCustomSlot: {
    type: Boolean,
    default: false,
  },
});

function handleDetail() {
  const item = props.latestData
  const id = item.checkupId
  const archiveId = btoa(item.archiveId)
  const userId = btoa(item.userId)
  const checkType = item.checkType

  const routePath = getCheckupDetailPath(checkType, id)
  if (!routePath) {
    proxy.$modal.msgError(i18n.global.t('checkups.unknownCheckupType'))
    return
  }
  
  proxy.$router.push({
    path: routePath, 
    query: { USER: userId, ARCHIVE: archiveId }
  })
}
</script>

<style scoped>
.report-container {
  padding: 1px;
  display: flex;
  border: none;
  gap: 20px;
  max-width: 100% !important;
  width: 100% !important;
}

.latest-details, .trend-chart {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 20px 20px 0px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

h4 {
  margin: 0 0 24px 0;
  color: #1a1a1a;
  font-size: 18px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  letter-spacing: 0.5px;
}

h4::before, h4::after {
  content: '';
  width: 24px;
  height: 3px;
  background: linear-gradient(90deg, transparent, #409eff);
  border-radius: 2px;
}

h4::after {
  background: linear-gradient(90deg, #409eff, transparent);
}



.details-descriptions {
  margin-bottom: 20px;
}

.latest-details-header {
  display: flex;
  justify-content: space-between;
}
</style>
