<template>
    <div class="report-container">
        <h1 id="reportTitle">健康管理评估报告</h1>
        <div class="information">
            <dd>
                <label>姓名：</label>
                <span id="name">{{ user.name }}</span>
            </dd>
            <dd>
                <label>性别：</label>
                <span id="sex">{{ getGenderLabel(user.gender) }} </span>
            </dd>
            <dd>
                <label>出生日期：</label>
                <span id="age">{{ user.birthday }}</span>
            </dd>
            <dd>
                <label>手机号：</label>
                <span id="mobile">{{ user.selfPhone }}</span>
            </dd>
        </div>
        <img src="@/assets/images/report-cover-bottom.png" class="indexbg">
    </div>
</template>

<script setup>
import { getGenderLabel } from '@/utils';

defineProps({
    user: {
        type: Object,
        default: () => ({}),
    }
})

</script>

<style scoped>
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

label {
    cursor: default;
}

.report-container {
    border: 1px solid #ccc;
    overflow: hidden;
    position: relative;
    margin: 10px;
    width: 210mm;
    height: 297mm;
    /* 强制分页 */
    page-break-after: always;
}

.report-container h1 {
    text-align: center;
    font-size: 54px;
    margin-top: 160px;
    font-weight: 600;
    letter-spacing: 8px;
    color: #000
}

.logo {
    margin: 50px 0 0 30px;
    width: 240px
}

.indexbg {
    position: absolute;
    bottom: 0;
    width: 100%
}

.code {
    position: absolute;
    bottom: 20px;
    right: 35px;
    text-align: center;
    width: 95px
}

.indextitle {
    position: absolute;
    bottom: 160px;
    text-align: center;
    width: 100%;
    font-size: 17px;
    font-weight: normal;
}

.information {
    font-size: 14px;
    width: 280px;
    margin: 155px auto 0 auto
}

.information>dd {
    line-height: 30px;
    margin-bottom: 10px
}

.information>dd>label {
    width: 75px;
    text-align: right;
    display: inline-block
}

.information>dd>span {
    width: 200px;
    border-bottom: 1px solid #000;
    display: inline-block;
    padding-left: 10px
}

.pagecon {
    padding: 10px 20px;
    position: relative;
}

.pagecon>span {
    position: absolute;
    right: 25px;
    bottom: 0;
}

@media print {
    .report-container {
        margin: 0;
        height: calc(297mm - 10px);
    }
}
</style>
