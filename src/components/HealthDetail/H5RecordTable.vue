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
                    <!-- MarkdownViewer 组件，在每行数据下面 -->
                    <div class="markdown-section" v-if="record.aiSuggestion">
                        <MarkdownViewer :content="record.aiSuggestion" :max-lines="2" />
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
    background-color: #fff;
    border-radius: 8px;
    padding: 15px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.records-title {
    font-size: 16px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 15px;
    text-align: center;
}

.records-table {
    width: 100%;
    border-collapse: collapse;
}

.table-header {
    display: flex;
    background-color: #f5f7fa;
    padding: 10px 0;
    font-weight: bold;
    color: #606266;
    border-bottom: 1px solid #ebeef5;
}

.header-cell {
    flex: 1;
    text-align: center;
    font-size: 14px;
}

.table-body {
    /* max-height: 300px; */
    overflow-y: auto;
}

.table-row {
    display: flex;
    flex-direction: column;
    padding: 10px 0;
    border-bottom: 1px solid #ebeef5;
}

.row-content {
    display: flex;
    width: 100%;
}

.body-cell {
    flex: 1;
    text-align: center;
    font-size: 14px;
    color: #606266;
}

.markdown-section {
    width: 100%;
    padding: 10px 0;
    /* border-top: 1px solid #f0f0f0; */
    margin-top: 10px;
}
</style>