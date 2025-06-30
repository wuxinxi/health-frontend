<template>
    <div class="records-container">
        <div class="records-title">{{ $t('views.recentList') }}</div>
        <div class="records-table">
            <div class="table-header">
                <div class="header-cell" v-for="(item, index) in headers" :key="index">{{ item.label }}</div>
            </div>
            <div class="table-body">
                <div class="table-row" v-for="(record, index) in records" :key="index">
                    <div class="row-content">
                        <div class="body-cell" v-for="(header, cellIndex) in headers" :key="cellIndex">
                            <slot :name="`cell-${header.key}`" :record="record" :index="index">
                                {{ getCellValue(record, header.key) }}
                            </slot>
                        </div>
                    </div>
                    <!-- AI 建议部分 -->
                    <div class="ai-suggestion-section" v-if="record.aiSuggestion">
                        <div class="ai-suggestion-content">
                            <MarkdownViewer :content="record.aiSuggestion" :max-lines="2" v-if="record.aiSuggestion" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import MarkdownViewer from '@/components/MarkdownViewer';

const props = defineProps({
    records: {
        type: Array,
        default: () => []
    },
    headers: {
        type: Array,
        default: () => []
    }
});

// 获取单元格值（支持嵌套路径，如 "user.name"）
const getCellValue = (record, key) => {
    if (!key || !record) return '';

    if (key.includes('.')) {
        return key.split('.').reduce((obj, part) => {
            return obj && obj[part] !== undefined ? obj[part] : '';
        }, record);
    }

    return record[key] || '';
};
</script>

<style scoped>
.records-container {
    background-color: #ffffff;
    border-radius: 6px;
    padding: 20px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid #e0e0e0;
}

.records-title {
    font-size: 18px;
    font-weight: 600;
    color: #424242;
    margin-bottom: 20px;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.medical-icon {
    font-size: 20px;
}

.records-table {
    width: 100%;
    border-collapse: collapse;
}

.table-header {
    display: flex;
    background-color: #f5f5f5;
    padding: 12px 0;
    font-weight: 600;
    color: #424242;
    border-bottom: 1px solid #e0e0e0;
    align-items: center;
}

.header-cell {
    flex: 1;
    text-align: center;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 20px;
}

.table-body {
    background-color: #ffffff;
}

.table-row {
    display: flex;
    flex-direction: column;
    background-color: #ffffff;
    border-bottom: 1px solid #f0f0f0;
    transition: background-color 0.2s ease;
}

.table-row:hover {
    background-color: #fafafa;
}

.row-content {
    display: flex;
    width: 100%;
    padding: 12px 0;
    align-items: center;
}

.body-cell {
    flex: 1;
    text-align: center;
    font-size: 14px;
    color: #616161;
    padding: 8px 12px;
    font-weight: 500;
    border-right: 1px solid #f0f0f0;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 20px;
}

.body-cell:last-child {
    border-right: none;
}

.ai-suggestion-section {
    width: 100%;
    background-color: #f8f9fa;
    padding: 6px;
    margin-bottom: 10px;
}

.ai-suggestion-content {
    padding: 0px 10px 5px 10px;
    background-color: #ffffff;
    border-radius: 4px;
    border-left: 3px solid #2196f3;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
</style>