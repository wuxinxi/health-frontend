<template>
  <section class="pre-shift-results">
    <div
      class="result-overview"
      :class="{
        'has-attention': result.attention.length,
        'has-no-results': !result.attention.length && !result.normal,
      }"
    >
      <div class="overview-symbol">
        <el-icon :size="28">
          <WarningFilled v-if="result.attention.length" />
          <CircleCheckFilled v-else-if="result.normal" />
          <InfoFilled v-else />
        </el-icon>
      </div>
      <div class="overview-copy">
        <h2>
          {{
            result.attention.length
              ? $t('preShift.attentionTitle', {
                  count: result.attention.length,
                })
              : result.normal
                ? $t('preShift.normalTitle')
                : $t('preShift.noResults')
          }}
        </h2>
        <p>
          {{
            $t('preShift.summary', {
              provided: result.provided,
              normal: result.normal,
              missing: result.missing,
            })
          }}
        </p>
        <div v-if="result.attention.length" class="attention-list">
          <el-tag
            v-for="metric in result.attention"
            :key="metric.key"
            :type="PRE_SHIFT_STATUS_TYPES[metric.status]"
            effect="plain"
          >
            {{ $t(metric.label) }} ·
            {{ $t(`preShift.status.${metric.status}`) }}
          </el-tag>
        </div>
      </div>
    </div>
    <div class="section-heading">
      <h3>{{ $t('preShift.results') }}</h3>
      <span>{{ $t('preShift.referenceHint') }}</span>
    </div>
    <div class="project-grid">
      <el-card
        v-for="(group, index) in result.groups"
        :key="group.key"
        class="project-card"
        shadow="never"
      >
        <template #header>
          <div class="project-heading">
            <span class="project-index">{{
              String(index + 1).padStart(2, '0')
            }}</span>
            <h3>{{ $t(group.label) }}</h3>
          </div>
        </template>
        <el-tag v-if="group.skipped" type="info">{{
          $t('preShift.status.skipped')
        }}</el-tag>
        <div v-else class="metric-list">
          <div
            v-for="metric in group.metrics"
            :key="metric.key"
            class="metric"
            :class="metric.status"
          >
            <div class="metric-top">
              <span class="metric-name">{{ $t(metric.label) }}</span>
              <el-tag
                size="small"
                :type="PRE_SHIFT_STATUS_TYPES[metric.status]"
              >
                {{ $t(`preShift.status.${metric.status}`) }}
              </el-tag>
            </div>
            <div class="metric-reading">
              <strong>{{ metric.display }}</strong>
              <span>{{ metric.unit }}</span>
            </div>
            <div class="metric-reference">
              {{ $t('preShift.reference') }}：{{ reference(metric) }}
            </div>
          </div>
        </div>
        <div
          v-if="group.key === 'alcohol' && !group.skipped"
          class="alcohol-levels"
        >
          {{ $t('preShift.alcoholRanges') }}
        </div>
      </el-card>
    </div>
    <PreShiftPsychologyCard :record="record" />
  </section>
</template>

<script setup>
import { computed } from 'vue'
import PreShiftPsychologyCard from './PreShiftPsychologyCard.vue'
import {
  CircleCheckFilled,
  InfoFilled,
  WarningFilled,
} from '@element-plus/icons-vue'
import { buildPreShiftResults, PRE_SHIFT_STATUS_TYPES } from '@/utils/preShift'

const props = defineProps({
  record: {
    type: Object,
    default: () => ({}),
  },
})
const result = computed(() => buildPreShiftResults(props.record))
const reference = (metric) =>
  metric.key === 'alcohol'
    ? '0 ≤ x < 20 mg/100ml'
    : `${metric.range[0]}–${metric.range[1]} ${metric.unit}`
</script>

<style scoped lang="scss">
.pre-shift-results {
  margin-bottom: 24px;
}

.result-overview {
  display: flex;
  gap: 18px;
  align-items: center;
  padding: 24px;
  background: #edf8f3;
  border: 1px solid #d4ebdf;
  border-radius: 16px;
  margin-bottom: 24px;
}

.overview-symbol {
  flex: 0 0 56px;
  height: 56px;
  display: grid;
  place-items: center;
  background: #fff;
  border-radius: 16px;
  color: #18a079;
}

.overview-copy {
  min-width: 0;
}

h2 {
  margin: 0;
  color: #1e293b;
  font-size: 22px;
  line-height: 1.5;
}

p {
  margin: 6px 0 0;
  color: #64748b;
  line-height: 1.7;
  font-size: 14px;
}

.has-attention {
  background: #fff8ee;
  border-color: #f3e1bf;

  .overview-symbol {
    color: #d18b26;
  }
}

.has-no-results {
  background: #f1f5f9;
  border-color: #e2e8f0;

  .overview-symbol {
    color: #64748b;
  }
}

.attention-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.section-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  margin: 0 0 14px;

  h3 {
    margin: 0;
    font-size: 16px;
    color: #1e293b;
  }

  span {
    color: #94a3b8;
    font-size: 13px;
  }
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.project-card {
  border-radius: 16px;
  border-color: #f1f5f9;

  :deep(.el-card__header) {
    padding: 18px;
    border-bottom-color: #f1f5f9;
  }

  :deep(.el-card__body) {
    padding: 18px;
  }
}

.project-heading {
  display: flex;
  align-items: center;
  gap: 10px;

  h3 {
    margin: 0;
    font-size: 16px;
    color: #1e293b;
  }
}

.project-index {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  color: #2b7de9;
  background: #edf4ff;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 700;
}

.metric-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.metric {
  padding-bottom: 14px;
  border-bottom: 1px dashed #e8edf3;

  &:last-child {
    border-bottom: 0;
    padding-bottom: 0;
  }
}

.metric-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  justify-content: space-between;
}

.metric-name {
  color: #64748b;
  font-size: 13px;
}

.metric-reading {
  margin-top: 8px;
  display: flex;
  align-items: baseline;
  gap: 6px;
  flex-wrap: wrap;

  strong {
    color: #1e293b;
    font-size: 30px;
    line-height: 1.35;
    font-variant-numeric: tabular-nums;
  }

  span {
    color: #94a3b8;
    font-size: 12px;
  }
}

.high .metric-reading strong,
.alcoholHigh .metric-reading strong {
  color: #d8494e;
}

.low .metric-reading strong,
.alcoholRisk .metric-reading strong,
.invalid .metric-reading strong {
  color: #bd7b20;
}

.metric-reference {
  margin-top: 5px;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.5;
}

.alcohol-levels {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px dashed #e8edf3;
  font-size: 12px;
  color: #64748b;
  line-height: 1.8;
  white-space: pre-line;
}

@media (max-width: 1200px) {
  .project-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .project-grid {
    grid-template-columns: 1fr;
  }

  .result-overview {
    padding: 18px;
    align-items: flex-start;
  }

  .overview-symbol {
    flex-basis: 40px;
    height: 40px;
    border-radius: 12px;
  }

  h2 {
    font-size: 18px;
  }
}
</style>
