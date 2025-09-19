<template>
    <div>
        <scroll-board :config="config" style="width:100%;height:220px" @mouseover="mouseoverHandler"
            @click="clickHandler" />
    </div>
</template>
<script setup>
import { ScrollBoard } from '@kjgl77/datav-vue3'
import { getContentSummary } from '@/utils/checkups';

const props = defineProps({
    data: {
        type: Object,
        default: () => {}
    }
})

// 配置数据，使用reactive创建响应式对象
const config = computed(() => ({
    header: ['姓名', '体检信息'],
    data: props.data?.map(item => {
        return [item.userName, '<span style="color: #F56C6C;">' + getContentSummary(item.content) + '</span>']
    }),
    index: true, // 显示索引列
    columnWidth: [50, 100],
    oddRowBGC: '#00000000',
    evenRowBGC: '#00000000',
    align: ['left'], // 对齐方式
}));

// 鼠标悬停事件处理函数
const mouseoverHandler = (e) => {
    console.log(e);
};

// 点击事件处理函数
const clickHandler = (e) => {
    console.log(e);
};
</script>

<style scoped>
.header {
    color: aliceblue;
    margin-top: -38px;
    margin-right: 10px;
    float: right;
}
</style>