<template>
  <div class="urine-detail-container">
    <div class="records-container">
      <div class="records-title">{{ $t('route.urine') }} {{ $t('views.recentList') }}</div>
      <div class="record-list">
        <template v-if="records.length > 0">
          <div class="record-card" v-for="(record, index) in records" :key="index">
            <div class="record-header">
              <span class="header-title">{{ $t('common.checkupTime') }}:</span>
              <span class="header-value">{{ record.measuredAt }}</span>
            </div>
            <div class="record-body">
              <div class="record-item" v-if="record.uro">
                <span class="item-label">{{ $t('views.urine.urobilinogen') }}:</span>
                <span class="item-value">{{ record.uro }}</span>
              </div>
              <div class="record-item" v-if="record.bld">
                <span class="item-label">{{ $t('views.urine.occultBlood') }}:</span>
                <span class="item-value">{{ record.bld }}</span>
              </div>
              <div class="record-item" v-if="record.bil">
                <span class="item-label">{{ $t('views.urine.bilirubin') }}:</span>
                <span class="item-value">{{ record.bil }}</span>
              </div>
              <div class="record-item" v-if="record.ket">
                <span class="item-label">{{ $t('views.urine.ket') }}:</span>
                <span class="item-value">{{ record.ket }}</span>
              </div>
              <div class="record-item" v-if="record.leu">
                <span class="item-label">{{ $t('views.urine.leukocytes') }}:</span>
                <span class="item-value">{{ record.leu }}</span>
              </div>
              <div class="record-item" v-if="record.glu">
                <span class="item-label">{{ $t('views.urine.glucose') }}:</span>
                <span class="item-value">{{ record.glu }}</span>
              </div>
              <div class="record-item" v-if="record.pro">
                <span class="item-label">{{ $t('views.urine.protein') }}:</span>
                <span class="item-value">{{ record.pro }}</span>
              </div>
              <div class="record-item" v-if="record.ph">
                <span class="item-label">PH:</span>
                <span class="item-value">{{ record.ph }}</span>
              </div>
              <div class="record-item" v-if="record.nit">
                <span class="item-label">{{ $t('views.urine.nitrite') }}:</span>
                <span class="item-value">{{ record.nit }}</span>
              </div>
              <div class="record-item" v-if="record.vc">
                <span class="item-label">{{ $t('views.urine.vitaminC') }}:</span>
                <span class="item-value">{{ record.vc }}</span>
              </div>
              <MarkdownViewer :content="record.aiSuggestion" :max-lines="2" v-if="record.aiSuggestion" />
            </div>
          </div>
        </template>
        <template v-else>
          <div class="no-data-message">
            {{ $t('index.noData') }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { CHECK_TYPE } from '@/constants/check_type_constants';
import { getRecentCheckupListByCheckType } from '@/api/health/h5';
import useH5Store from '@/store/modules/h5'
import MarkdownViewer from '@/components/MarkdownViewer'

const h5Store = useH5Store()
const records = ref([]);

onMounted(() => {
  getRecentCheckupListByCheckType(h5Store.archiveId, CHECK_TYPE.UE).then(res => {
    records.value = res.data;
  });
});
</script>

<style scoped>
.urine-detail-container {
  padding: 15px;
  background-color: #f5f7fa;
  min-height: 100vh;
  font-family: Arial, sans-serif;
}

.records-container {
  margin-bottom: 16px;
}

.records-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  text-align: center;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.record-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
  border-bottom: 1px solid #ebeef5;
}

.header-title {
  color: #909399;
  font-size: 14px;
  margin-right: 8px;
}

.header-value {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

.record-body {
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}

.record-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-label {
  color: #909399;
  font-size: 14px;
  white-space: nowrap;
}

.item-value {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

@media screen and (max-width: 480px) {
  .record-body {
    grid-template-columns: 1fr;
  }
}
.no-data-message {
  text-align: center;
  color: #909399;
  font-size: 16px;
  margin-top: 20px;
}
</style>