<template>
    <div class="app-container">
        <button class="print" v-print="print">print</button>
        <div class="report-content" id="printMe">
            <ReportCover />
            <ReportIntroduction />
            <ReportItem :data="bpData">
                <div class="bp-range">
                    <img src="@/assets/images/bp_range.svg" />
                </div>
            </ReportItem>
            <ReportItem :data="bfData" />

        </div>
    </div>

</template>

<script setup>
import ReportCover from './components/ReportCover.vue';
import ReportIntroduction from './components/ReportIntroduction.vue';
import ReportItem from './components/ReportItem.vue';


const print = {
    id: 'printMe',
    popTitle: ' ',
    beforeOpenCallback: () => {
    },
    closeCallback: () => {
    }
};

const bfData = {
    measuredAt: '2025-08-03 10:00:00',
    title: '血脂检查',
    icon: 'icon',
    aiSuggestion: '哈哈哈哈哈',
    span: 6,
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


const bpData = {
    measuredAt: '2025-01-01 10:00:00',
    title: '血压检查',
    icon: 'icon-bp',
    aiSuggestion: '哈哈哈哈哈',
    span: 8,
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
            span: 7,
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
}

.report-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}
</style>