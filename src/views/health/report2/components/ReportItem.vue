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

const defineData = {
    title: '血压检查',
    icon: 'icon-bp',
    aiSuggestion: '',
    span: 8,
    items: [
        {
            label: '收缩压：',
            value: '100 mmHg',
            status: 0, //正常
            span: 8,
        },
        {
            label: '舒张压：',
            value: '99 mmHg',
            status: 1, //过大
            span: 8,
        },
        {
            label: '心率：',
            value: '99 次/分',
            status: -1, // 过低
            span: 7,

        }
    ]
}

const props = defineProps({
    data: {
        type: Object,
        default: () => {
            return {};
        }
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

</script>

<style>
@media print {
    .report-container {
        border: 0px;
    }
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