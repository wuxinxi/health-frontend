<template>
  <div class="device-map-demo">
    <div class="demo-header">
      <h2>设备分布地图演示</h2>
      <div class="stats-bar">
        <div class="stat-item">
          <span class="label">总设备数:</span>
          <span class="value">{{ totalDevices }}</span>
        </div>
        <div class="stat-item">
          <span class="label">在线设备:</span>
          <span class="value online">{{ onlineDevices }}</span>
        </div>
        <div class="stat-item">
          <span class="label">离线设备:</span>
          <span class="value offline">{{ offlineDevices }}</span>
        </div>
      </div>
    </div>
    
    <div class="map-container">
      <ChinaMapChart />
    </div>
    
    <div class="legend">
      <div class="legend-title">设备数量图例</div>
      <div class="legend-items">
        <div class="legend-item">
          <span class="color-box" style="background: #FF6B6B;"></span>
          <span>200台以上</span>
        </div>
        <div class="legend-item">
          <span class="color-box" style="background: #4ECDC4;"></span>
          <span>100-199台</span>
        </div>
        <div class="legend-item">
          <span class="color-box" style="background: #45B7D1;"></span>
          <span>50-99台</span>
        </div>
        <div class="legend-item">
          <span class="color-box" style="background: #96CEB4;"></span>
          <span>50台以下</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { deviceDistributionMockData } from '@/mock/deviceDistribution';
import { onMounted, ref } from 'vue';
import ChinaMapChart from './ChinaMapChart.vue';

const totalDevices = ref(0);
const onlineDevices = ref(0);
const offlineDevices = ref(0);

onMounted(() => {
  // 使用Mock数据计算统计信息
  const mockData = deviceDistributionMockData.data;
  totalDevices.value = mockData.totalDevices;
  onlineDevices.value = mockData.onlineDevices;
  offlineDevices.value = mockData.offlineDevices;
});
</script>

<style lang="scss" scoped>
.device-map-demo {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  display: flex;
  flex-direction: column;
  padding: 20px;
  box-sizing: border-box;

  .demo-header {
    color: white;
    margin-bottom: 20px;

    h2 {
      margin: 0 0 15px 0;
      text-align: center;
      font-size: 24px;
    }

    .stats-bar {
      display: flex;
      justify-content: center;
      gap: 40px;

      .stat-item {
        .label {
          color: #ccc;
          margin-right: 5px;
        }

        .value {
          font-weight: bold;
          font-size: 18px;

          &.online {
            color: #52C41A;
          }

          &.offline {
            color: #FF4D4F;
          }
        }
      }
    }
  }

  .map-container {
    flex: 1;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.3);
    position: relative;
  }

  .legend {
    margin-top: 15px;
    color: white;
    text-align: center;

    .legend-title {
      font-size: 14px;
      margin-bottom: 10px;
      color: #ccc;
    }

    .legend-items {
      display: flex;
      justify-content: center;
      gap: 20px;

      .legend-item {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;

        .color-box {
          width: 16px;
          height: 16px;
          border-radius: 2px;
        }
      }
    }
  }
}
</style>