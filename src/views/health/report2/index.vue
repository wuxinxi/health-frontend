<template>
    <div class="app-container">
        <el-button type="primary" class="print" :icon="Printer" @click="handlePrint">打印</el-button>
        <button ref="printButtonRef" :style="{ display: 'none' }" v-print="print">print</button>
        <div class="report-content" id="printMe">
            <ReportCover />
            <ReportIntroduction />

            <BfHistory v-if="data.bfCheckupList && data.bfCheckupList.length > 0" :data="data.bfCheckupList"
                :userDefault="false" />
            <BpHistory v-if="data.bpCheckupList && data.bpCheckupList.length > 0" :data="data.bpCheckupList"
                :userDefault="false" />
            <Spo2History v-if="data.boCheckupList && data.boCheckupList.length > 0" :data="data.boCheckupList"
                :userDefault="false" />
        </div>
    </div>

</template>

<script setup>
import { getHistoryInfo } from '@/api/health/history';
import { PRINT_ENDING, PRINT_PREPARE } from "@/constants/bus_constants";
import emitter from "@/utils/bus";
import BfHistory from '@/views/health/history/components/BfHistory.vue';
import BpHistory from '@/views/health/history/components/BpHistory.vue';
import Spo2History from '@/views/health/history/components/Spo2History.vue';
import { Printer } from '@element-plus/icons-vue';
import ReportCover from './components/ReportCover.vue';
import ReportIntroduction from './components/ReportIntroduction.vue';

const { proxy } = getCurrentInstance();

const data = ref({})
const printButtonRef = ref(null);

const print = {
    id: 'printMe',
    popTitle: '',
    closeCallback: () => {
        handleAfterPrint()
    }
};

onMounted(() => {
    const archiveId = proxy.$route.params.id
    const query = {
        archiveId: archiveId
    }
    getHistoryInfo(query).then((response) => {
        data.value = response.data;
    })
});

const handlePrint = () => {
    handleBeforePrint()
    setTimeout(() => {
        if (printButtonRef.value) {
            printButtonRef.value.click();
        }
    }, 300);

};

const handleBeforePrint = () => {
    emitter.emit(PRINT_PREPARE);
};

const handleAfterPrint = () => {
    emitter.emit(PRINT_ENDING);
};

</script>

<style scoped>
.app-container {
    padding: 20px;
    width: 100%;
    min-height: 100vh;
}

.print {
    position: fixed;
    top: 15%;
    right: 5%;
}

.report-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

.bp-range {
    margin-top: 20px;
    margin-bottom: -20px;
    display: flex;
    justify-content: center;
}
</style>