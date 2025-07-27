<template>
    <div v-if="data" class="report-container">
        <div class="checkup-item">
            <div class="report-container-header">
                <h1 class="checkup-title">AI智能分析报告</h1>
            </div>

            <div class="suggestion" v-if="data.reportContent">
                <MarkdownViewer :content="data.reportContent" :maxLines="-1" />
            </div>
        </div>
    </div>

</template>

<script setup>
import { getAiReport } from '@/api/health/ai_report';
import MarkdownViewer from '@/components/MarkdownViewer';

const props = defineProps({
    archiveId: {
        type: Number,
        default: true
    }
})

const data = ref({})

onMounted(() => {
    console.log('archiveId', props.archiveId)
    getAiReport(props.archiveId).then(res => {
        data.value = res.data
    })
})

</script>

<style scoped>
.suggestion {
    padding: 0px 10px;
}
</style>