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
            <ReportItem2 />
        </div>
    </div>

</template>

<script setup>
import ReportCover from './components/ReportCover.vue';
import ReportIntroduction from './components/ReportIntroduction.vue';
import ReportItem from './components/ReportItem.vue';
import ReportItem2 from './components/ReportItem2.vue';


const print = {
    id: 'printMe',
    popTitle: ' ',
    beforeOpenCallback: () => {
    },
    closeCallback: () => {
    }
};

const bpData = {
    title: '血压检查',
    icon: 'icon-bp',
    aiSuggestion: '哈哈哈哈哈',
    items: [
        {
            label: '收缩压',
            value: '100 mmHg',
            status: 0, //正常
            span: 8,
        },
        {
            label: '舒张压',
            value: '99 mmHg',
            status: 1, //过大
            span: 8,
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