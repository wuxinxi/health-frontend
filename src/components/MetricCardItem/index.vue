<template>
  <div class="item-metric-card">
    <div class="card-content">
      <div class="metric-icon-wrapper" :style="{ backgroundColor: bgColor }">
        <img class="metric-icon" :src="icon"/>
      </div>
      <div class="metric-text">
        <div class="metric-label">{{ label }}</div>
        <div class="metric-value">
          <count-up :end-val="value" :duration="2.5" :decimals="0" />
        </div>
       
      </div>
    </div>
    <div v-if="change !== undefined" class="metric-change" :class="change >= 0 ? 'positive' : 'negative'">
      {{ $t('index.comparedToYesterday') }} {{ change >= 0 ? '+' : '' }}<count-up :end-val="parseFloat(change)"
        :duration="2.5" :decimals="2" />%
    </div>
  </div>
</template>

<script setup>
import CountUp from '@/views/components/CountUp.vue'

const props = defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: Number,
    required: true,
  },
  icon: {
    type: String,
    required: true,
  },
  change: {
    type: Number,
    default: undefined,
  },
  bgColor: {
    type: String,
    default: '#0073B7', // 默认蓝色
  },
  iconColor: {
    type: String,
    default: '#fff', // 默认白色
  },
});
</script>

<style scoped>
.item-metric-card {
  border-radius: 2px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  color: #333;
}

.metric-change {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 10px;
  border-bottom-left-radius: 5px;
  font-size: 12px;
  color: #fff;
  z-index: 1;
}

.card-content {
  display: flex;
  align-items: flex-start;
}

.metric-icon-wrapper {
  width: 90px;
  height: 90px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}

.metric-icon {
  width: 40px;
  height: 40px;
}

.metric-text {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding-top: 15px;
  padding-left: 20px;
}

.metric-value {
  font-size: 22px;
  font-weight: bold;
  color: #666;
}

.metric-label {
  color: #676A6C;
  font-size: 16px;
  margin-bottom: 5px;
  font-weight: normal;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}  

.metric-change {
  font-size: 12px;
}

.metric-change.positive {
  color: #57C88C;
}

.metric-change.negative {
  color: #ff9999;
}
</style>