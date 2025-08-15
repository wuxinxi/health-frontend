<template>
    <div class="container">
        <div class="checkup-item">
            <div class="report-container-header">
                <h3 class="checkup-title">{{ $t('h5.view.aiReport') }}</h3>
            </div>

            <div class="suggestion" v-if="data && data.reportContent">
                <MarkdownViewer :content="data.reportContent" :maxLines="-1" />
            </div>

            <template v-else>
                <div class="no-data-message">
                    {{ $t('index.noData') }}
                </div>
            </template>
        </div>
    </div>

</template>

<script setup>
import { getAiReport } from '@/api/health/h5';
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
    border-radius: 8px;
    padding: 0px 14px 14px 14px;
    border-radius: 18px;
    background: #fff;
    box-shadow: 0 2px 8px 0 rgba(0,0,0,0.04);
    font-size: 16px;
    line-height: 1.7;
    color: #333;
}

.checkup-title {
    color: #333;
}

.container {
    padding: 15px;
    background-color: #f5f7fa;
    min-height: 100vh;
    font-family: Arial, sans-serif;
}

.no-data-message {
  text-align: center;
  color: #909399;
  font-size: 16px;
  margin-top: 100%;
}
</style>