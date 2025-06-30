<template>
    <div class="records-container">
        <div class="records-title">{{ $t('views.recentList') }}</div>
        <div class="records-cards">
            <div class="record-card" v-for="(record, index) in records" :key="index">
                <div class="card-main">
                    <div class="leading-values">
                        <slot name="leading-content" :record="record"></slot>
                    </div>
                    <div class="trailing-value" v-if="trailing">
                        <el-icon>
                            <Timer />
                        </el-icon>
                        <slot name="trailing-content" :record="record"></slot>
                    </div>
                </div>
                <div class="card-footer">
                    <span class="measured-at">{{ record.measuredAt }}</span>
                    <div class="tag" v-bind="$attrs">
                        <slot name="tag" :record="record"></slot>
                    </div>
                </div>
                <MarkdownViewer :content="record.aiSuggestion" :max-lines="2" mask-color="#f8f9f9" v-if="record.aiSuggestion" />
            </div>
        </div>
    </div>
</template>

<script setup>
import MarkdownViewer from '@/components/MarkdownViewer'

const props = defineProps({
  records: {
    type: Array,
    default: () => [],
  },
  trailing: {
    type: Boolean,
    default: true,
  }
});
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

.records-cards {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.record-card {
    width: 100%;
    box-sizing: border-box;
    margin: 0 auto;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 15px;
    background-color: #f8f9f9;
}

.card-main {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.leading-values {
    display: flex;
    align-items: baseline;
}

.trailing-value {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #909399;
    font-size: 14px;
}

.card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
}

.measured-at {
    font-size: 14px;
    color: #909399;
}

.tag {
    font-size: 14px;
    font-weight: bold;
    color: #303133;
}


/* 适配大屏时多列 */
@media (min-width: 600px) {
    .records-cards {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 16px;
    }

    .record-card {
        width: calc(50% - 16px);
        font-size: 16px;
    }
}

@media (min-width: 900px) {
    .record-card {
        width: calc(33.33% - 16px);
    }
}
</style>