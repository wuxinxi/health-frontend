<template>
    <div class="report-container">
        <div class="checkup-item">
            <h4 class="checkup-title">{{ props.data.title }}</h4>

            <el-row :gutter="20">
                <el-col v-for="(item, index) in props.data.items" :key="index" style="flex: 1;">
                    <div class="result-item">
                        <div class="label-value-row">
                            <label>{{ item.label }}：</label>
                            <div class="value">{{ item.value }}</div>
                        </div>
                        <span class="status" :class="getStatusClass(item.status)">
                            {{ getStatusLabel(item.status) }}
                        </span>
                    </div>
                </el-col>
            </el-row>

            <!-- range -->
            <slot></slot>
            <ReportTrend :data="props.chartData" :default-type="props.defalutType"/>
            <div class="ai-suggestion">
                <label>AI建议：</label>
                <MarkdownViewer :content="props.data.aiSuggestion" maxLines="-1" />
            </div>
        </div>
    </div>
</template>

<script setup>
import '@/assets/styles/report-module.css';
import MarkdownViewer from '@/components/MarkdownViewer';
import ReportTrend from './ReportTrend';

const props = defineProps({
    data: {
        type: Object,
        default: () => {
            return {};
        }
    },
    chartData: {
        type: Object,
        default: () => {
            return {};
        }
    },
    defalutType: {
        type: String,
        default: 'line'
    }
})

function getStatusClass(status) {
    if (status === -1) {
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
    } else if (status === 1) {
        return '过高';
    } else {
        return '正常';
    }
}

onMounted(() => { 
    console.log(props.chartData);
    
});

</script>

<style>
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