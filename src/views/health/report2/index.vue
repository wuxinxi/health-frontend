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


            <!-- <ReportItem :data="bpData" :chart-data="chartData">
                <div class="bp-range">
                    <img src="@/assets/images/bp_range.svg" />
                </div>
            </ReportItem>

            <ReportItem :data="bfData" :chart-data="chartData" />
            <ReportItem :data="bsData" :chart-data="chartData" />  -->

        </div>
    </div>

</template>

<script setup>
import { getHistoryInfo } from '@/api/health/history';
import { PRINT_ENDING, PRINT_PREPARE } from "@/constants/bus_constants";
import i18n from '@/language';
import emitter from "@/utils/bus";
import BfHistory from '@/views/health/history/components/BfHistory.vue';
import BpHistory from '@/views/health/history/components/BpHistory.vue';
import Spo2History from '@/views/health/history/components/Spo2History.vue';
import { Printer } from '@element-plus/icons-vue';
import ReportCover from './components/ReportCover.vue';
import ReportIntroduction from './components/ReportIntroduction.vue';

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
    const query = {
        archiveId: 1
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


const chartData = reactive({
    labels: ['2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23', '2021-12-12 12:12:23'],
    datasets: [
        {
            label: i18n.global.t('views.bs.indicators.bs'),
            data: [10, 20, 30, 20, 30, 40, 50, 20],
            borderColor: '#FF6384'
        }
    ]
})

const bfData = {
    measuredAt: '2025-08-03 10:00:00',
    title: '血脂检查',
    icon: 'icon',
    aiSuggestion: '哈哈哈哈哈',
    items: [
        {
            label: '总胆固醇',
            value: '100 mmol/L',
            status: 0, //正常
        },
        {
            label: 'HDL',
            value: '99 mmol/L',
            status: 1, //过大
        },
        {
            label: 'LDL',
            value: '99 次/分',
            status: -1, // 过低
            span: 7,
        },
        {
            label: '甘油三酯',
            value: '99 mmol/L',
            status: -1, // 过低
        }
    ]
}


const bsData = {
    measuredAt: '2025-08-03 10:00:00',
    title: '血糖检查',
    icon: 'icon',
    aiSuggestion: '哈哈哈哈哈',
    items: [
        {
            label: '血糖',
            value: '100 mmol/L',
            status: 0, //正常
        }
    ]
}


const bpData = {
    measuredAt: '2025-01-01 10:00:00',
    title: '血压检查',
    icon: 'icon-bp',
    aiSuggestion: '哈哈哈哈哈',
    items: [
        {
            label: '收缩压',
            value: '100 mmHg',
            status: 0, //正常
        },
        {
            label: '舒张压',
            value: '99 mmHg',
            status: 1, //过大
        },
        {
            label: '心率',
            value: '99 次/分',
            status: -1, // 过低
        }
    ]
}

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