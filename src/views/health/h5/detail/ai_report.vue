<template>
    <div v-if="data" class="container">
        <div class="checkup-item">
            <div class="report-container-header">
                <h3 class="checkup-title">AI智能分析报告</h3>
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
import useH5Store from '@/store/modules/h5';

const h5Store = useH5Store()

const data = ref({})

onMounted(() => {
    getAiReport(h5Store.archiveId).then(res => {
        data.value = res.data
    })
})

</script>

<style scoped>
.suggestion {
    padding: 0px 10px;
    border-radius: 8px;
    padding: 0px 14px 14px 14px;
    
}

.container {
    padding: 15px;
    background-color: #f5f7fa;
    min-height: 100vh;
    font-family: Arial, sans-serif;
}
</style>