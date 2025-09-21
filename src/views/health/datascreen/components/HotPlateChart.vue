<template>
  <div class="ranking-board-container">
    <scroll-ranking-board class="ranking-board" :config="config" />
  </div>
</template>

<script setup>
import { ScrollRankingBoard } from '@kjgl77/datav-vue3'
import { computed } from "vue";

const props = defineProps({
  chartData: {
    type: Array,
    default: () => []
  }
});

const config = computed(() => (
  {
    data: props.chartData
  }
))

</script>

<style lang="scss" scoped>
.ranking-board-container {
  display: flex;
  justify-content: center;
}

.ranking-board {
  width: 90%;
  height: 300px;
}

.echarts {
  width: 100%;
  // height: v-bind(chartHeight);
}

.echarts-header {
  box-sizing: border-box;
  display: flex;
  height: 36px;
  margin: 10px 10px 0;
  line-height: 36px;
  background: url("../images/rankingChart-bg.png") no-repeat;
  background-size: 100% 100%;

  span {
    width: 18%;
    margin-left: 4px;
    font-size: 14px;
    font-weight: bold;
    color: #fdbc52;
    text-align: center;

    &:nth-child(2) {
      margin-left: 4px;
    }

    &:last-child {
      width: 20%;
      margin-left: 60px;
    }
  }
}
</style>