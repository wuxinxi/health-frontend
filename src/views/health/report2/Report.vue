<template>
    <div class="app-container">
        <el-button type="primary" class="print" :icon="Printer" :disabled="psychLoading" @click="handlePrint">打印</el-button>
        <button ref="printButtonRef" :style="{ display: 'none' }" v-print="print">print</button>
        <div class="report-content" id="printMe">
            <ReportCover :user="userInfo" />
            <ReportIntroduction />
            <ReportPsychSummary :summary="psychSummary" :trend="psychTrend" :insight="psychInsight" />

            <component v-for="item in sortedComponents" :is="item.component" :key="item.name" :data="item.data"
                :userDefault="false" :gender="getGenderStringLabel(userInfo.gender)" />

            <ReportAi v-if="id && enableAi" :archiveId="id" />
        </div>
    </div>

</template>

<script setup>
import { getArchiveById } from "@/api/health/archive";
import { getHistoryInfo } from '@/api/health/history';
import { getStressFatigueReport, listStressFatigueRecord } from '@/api/health/stressFatigue';
import { PRINT_ENDING, PRINT_PREPARE } from "@/constants/bus_constants";
import useTagsViewStore from '@/store/modules/tagsView';
import { getGenderStringLabel } from '@/utils';
import emitter from "@/utils/bus";
import BfHistory from '@/views/health/history/components/BfHistory.vue';
import BpHistory from '@/views/health/history/components/BpHistory.vue';
import BsHistory from '@/views/health/history/components/BsHistory.vue';
import ChoHistory from '@/views/health/history/components/ChoHistory.vue';
import EcgHistory from '@/views/health/history/components/ECGHistory.vue';
import HemoglobinHistory from '@/views/health/history/components/HemoglobinHistory.vue';
import MediaDiagnosisHistory from '@/views/health/history/components/MediaDiagnosisHistory.vue';
import RtcfHistory from '@/views/health/history/components/RtcfHistory.vue';
import Scl90History from '@/views/health/history/components/Scl90History.vue';
import Spo2History from '@/views/health/history/components/Spo2History.vue';
import TcmHistory from '@/views/health/history/components/TcmHistory.vue';
import TemperatureHistory from '@/views/health/history/components/TemperatureHistory.vue';
import UaHistory from '@/views/health/history/components/UaHistory.vue';
import UrineHistory from '@/views/health/history/components/UrineHistory.vue';
import VisionHistory from '@/views/health/history/components/VisionHistory.vue';
import WhrHistory from '@/views/health/history/components/WhrHistory.vue';
import Ad8History from '@/views/health/history/components/Ad8History.vue';
import MmseHistory from '@/views/health/history/components/MmseHistory.vue';
import LungHistory from '@/views/health/history/components/LungHistory.vue';
import AlcoholHistory from '@/views/health/history/components/AlcoholHistory.vue';
import { Printer } from '@element-plus/icons-vue';
import { ref } from "vue";
import ReportAi from './components/ReportAi.vue';
import ReportCover from './components/ReportCover.vue';
import ReportIntroduction from './components/ReportIntroduction.vue';
import ReportPsychSummary from './components/ReportPsychSummary.vue';
import { buildPsychReportData, extractPsychAiInsight } from './psychSummary.js';

const tagsViewStore = useTagsViewStore()
const { proxy } = getCurrentInstance();

const id = ref(null)

const userInfo = ref({})
const data = ref({})
const printButtonRef = ref(null);
const psychSummary = ref(null);
const psychTrend = ref([]);
const psychInsight = ref(null);
const psychLoading = ref(false);

const props = defineProps({
    enableAi: {
        type: Boolean,
        default: true
    }
});

provide('enableAi', props.enableAi);

const print = {
    id: 'printMe',
    popTitle: '',
    extraHead: '<style>@page { size: A4; }</style>',
    closeCallback: () => {
        handleAfterPrint()
    }
};

onMounted(() => {
    const archiveId = proxy.$route.params.id
    id.value = Number(archiveId)
    const query = {
        archiveId: archiveId
    }
    getArchiveInfo(archiveId)
    loadPsychReport(archiveId)
    getHistoryInfo(query).then((response) => {
        data.value = response.data;
    })
});

async function loadPsychReport(archiveId) {
    psychLoading.value = true
    psychSummary.value = null
    psychTrend.value = []
    psychInsight.value = null
    try {
        const response = await listStressFatigueRecord({ archiveId, pageNum: 1, pageSize: 20 })
        const report = buildPsychReportData(response.rows, archiveId)
        if (!report) return
        psychSummary.value = report.summary
        psychTrend.value = report.trend
        if (report.checkupId) {
            try {
                const detail = await getStressFatigueReport(report.checkupId)
                psychInsight.value = extractPsychAiInsight(detail, archiveId)
            } catch (error) {
                console.warn('AI 心理评测摘要加载失败', error)
            }
        }
    } catch (error) {
        console.warn('AI 心理评测历史记录加载失败', error)
    } finally {
        psychLoading.value = false
    }
}

function getArchiveInfo(archieId) {
    getArchiveById(archieId).then((response) => {
        userInfo.value = response.data
        setTagTitle(userInfo.value.name)
    })
}

function setTagTitle(title){
    tagsViewStore.updateVisitedView({
    path: proxy.$route.path,
    title: title
  });
}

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


const componentDataMap = [
    { name: 'AlcoholHistory', listKey: 'alcoholCheckupList', component: AlcoholHistory },
    { name: 'BfHistory', listKey: 'bfCheckupList', component: BfHistory },
    { name: 'BpHistory', listKey: 'bpCheckupList', component: BpHistory },
    { name: 'VisionHistory', listKey: 'visionList', component: VisionHistory },
    { name: 'Spo2History', listKey: 'boCheckupList', component: Spo2History },
    { name: 'ChoHistory', listKey: 'cholesterolCheckupList', component: ChoHistory },
    { name: 'HemoglobinHistory', listKey: 'hemoglobinCheckupList', component: HemoglobinHistory },
    { name: 'TemperatureHistory', listKey: 'temperatureList', component: TemperatureHistory },
    { name: 'UaHistory', listKey: 'uaCheckupList', component: UaHistory },
    { name: 'UrineHistory', listKey: 'urineList', component: UrineHistory },
    { name: 'WhrHistory', listKey: 'waistHipRateList', component: WhrHistory },
    { name: 'BsHistory', listKey: 'bsCheckupList', component: BsHistory },
    { name: 'EcgHistory', listKey: 'ecgCheckupList', component: EcgHistory },
    { name: 'RtcfHistory', listKey: 'rtcfCheckupList', component: RtcfHistory },
    { name: 'Scl90History', listKey: 'scl90CheckupList', component: Scl90History },
    { name: 'TcmHistory', listKey: 'tcmCiCheckupList', component: TcmHistory },
    { name: 'MediaDiagnosisHistory', listKey: 'mediaDiagnosisCheckupList', component: MediaDiagnosisHistory },
    { name: 'Ad8History', listKey: 'ad8CheckupList', component: Ad8History },
    { name: 'MmseHistory', listKey: 'mmseCheckupList', component: MmseHistory },
    { name: 'LungHistory', listKey: 'lungCheckupList', component: LungHistory },
];

// 根据时间排序
const sortedComponents = computed(() => {
    return componentDataMap
        .map(item => {
            const list = data.value[item.listKey] || [];
            const last = list.length > 0 ? list[list.length - 1] : null;
            return {
                ...item,
                show: list.length > 0,
                lastMeasureAt: last ? new Date(last.measuredAt) : null,
                data: list
            };
        })
        .filter(item => item.show)
        .sort((a, b) => {
            if (!a.lastMeasureAt && !b.lastMeasureAt) return 0;
            if (!a.lastMeasureAt) return 1;
            if (!b.lastMeasureAt) return -1;
            // 降序排列：越晚的越靠前
            return b.lastMeasureAt.getTime() - a.lastMeasureAt.getTime();
        });
});

</script>

<style scoped>
.app-container {
    padding: 20px;
    width: 100%;
    min-height: 100vh;
}

.print {
    position: fixed;
    top: 25%;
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
