<template>
    <div class="report-container">
        <div class="checkup-item">
            <div class="report-container-header">
                <h2 class="checkup-title">{{ title }}</h2>
                <el-text class="text-muted">{{ $t('common.checkupTime') }}：{{ leftItems[0].value }}</el-text>
            </div>

            <h4>{{ $t('views.vision.leftEye.title') }}</h4>
            <el-row :gutter="20" style="flex-wrap: wrap;">
                <el-col v-for="(item, index) in leftItems.slice(1)" :key="index"
                    style="flex: 1; min-width: 200px;">
                    <div class="result-item">
                        <div class="label-value-row">
                            <label>{{ item.label }}：</label>
                            <div class="value">{{ item.value }} {{ item.unit }}</div>
                        </div>
                        <span class="status" :class="getStatusClass(item.status)"
                            v-if="item.status !== null && item.status !== undefined">
                            {{ getStatusLabel(item.status) }}
                        </span>
                    </div>
                </el-col>
            </el-row>

            <h5>{{ $t('views.vision.rightEye.title') }}</h5>
            <el-row :gutter="20" style="flex-wrap: wrap;">
                <el-col v-for="(item, index) in rightItems.slice(1)" :key="index"
                    style="flex: 1; min-width: 200px;">
                    <div class="result-item">
                        <div class="label-value-row">
                            <label>{{ item.label }}：</label>
                            <div class="value">{{ item.value }} {{ item.unit }}</div>
                        </div>
                        <span class="status" :class="getStatusClass(item.status)"
                            v-if="item.status !== null && item.status !== undefined">
                            {{ getStatusLabel(item.status) }}
                        </span>
                    </div>
                </el-col>
            </el-row>

            <!-- range -->
            <slot></slot>
            <ReportTrend :data="chartData" :default-type="chartType" />
            <div class="ai-suggestion" v-if="latestData.aiSuggestion && enableAi">
                <label>AI建议：</label>
                <MarkdownViewer :content="latestData.aiSuggestion" :maxLines="-1" />
            </div>
        </div>

        <div class="record-tips">
            提示：本评估报告结论和建议不能作为诊断和治疗依据，仅供参考
        </div>
    </div>
</template>

<script setup>
import '@/assets/styles/report-module.css';
import MarkdownViewer from '@/components/MarkdownViewer';
import ReportTrend from './ReportTrend';

const enableAi = inject('enableAi', true);

const props = defineProps({
    title: {
        type: String,
        default: '',
    },
    leftItems: {
        type: Array,
        default: () => [],
    },
    rightItems: {
        type: Array,
        default: () => [],
    },
    latestData: {
        type: Object,
        default: () => ({}),
    },
    chartData: {
        type: Object,
        default: () => {
            return {};
        }
    },
    chartType: {
        type: String,
        default: 'line'
    }
})


function getStatusClass(status) {
    if (status < 0) {
        return 'status-warning';
    } else if (status === 1) {
        return 'status-danger';
    } else {
        return 'status-normal';
    }
}

function getStatusLabel(status) {
    if (status === -1) {
        return '偏低';
    } else if (status === -2) {
        return '异常';
    } else if (status === 1) {
        return '过高';
    } else {
        return '正常';
    }
}

</script>

<style>
.report-container-header {
    display: flex;
    justify-content: space-between;
}

.result-item {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.label-value-row {
    display: flex;
    align-items: center;
}

.value {
    margin-left: 8px;
}
</style>