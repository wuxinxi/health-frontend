<template>
    <div class="app-container">
        <button class="print" v-print="print">print</button>
        <div class="report-content" id="printMe">
            <ReportCover />
            <ReportIntroduction />
            <ReportItem />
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