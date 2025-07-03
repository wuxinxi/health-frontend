<template>
    <div class="tile-item" :style="{ backgroundImage: gradient }">
       <div class="tile-icon">
        <img :src="icon" alt="tile-icon">
       </div>
       <div class="tile-content">
        <div class="tile-title">{{ title }}</div>
        <div class="tile-value">{{ value }}</div>
       </div>
    </div>
</template>

<script setup>

const props = defineProps({
    icon: {
        type: String,
        default: ''
    },
    title: {
        type: String,
        default: ''
    },
    value: {
        type: String,
        default: '0'
    },
    gradient: {
        type: String,
        default: 'linear-gradient(rgba(255,123,126,0)0,rgba(255,123,126,.2) 93%,#ff7b7e 100%)'
    }
})

</script>

<style scoped>

@font-face {
    font-family: 'zqkhyt'; 
    src: url('@/assets/fonts/zqkhyt.woff') format('woff'); 
    font-weight: normal;
    font-style: normal;
}

.tile-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    padding: 10px 15px;
    gap: 10px;
    width: 238px;
    height: 80px;
    background-image: linear-gradient(rgba(255,123,126,0)0,rgba(255,123,126,.2) 93%,#ff7b7e 100%);
    box-sizing: border-box;
}

.tile-icon {
    display: flex;
    align-items: center;
    justify-content: center;
}

.tile-icon img {
    width: 30px;
    height: 30px;
}

.tile-title {
    color: #23cefd;;
    font-size: 18px;
    font-family: "Helvetica Neue",微软雅黑,Helvetica,Arial,sans-serif;
    font-weight: bold;
    margin-bottom: 5px;
}

.tile-value {
    font-size: 42px;
    color: #fff;
    font-family: 'zqkhyt';
    margin-top: 5px;
}

</style>