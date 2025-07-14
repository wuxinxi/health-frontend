<template>
    <div class="report-container">
        <!-- 头部信息 -->
        <div class="report-header">
            <div class="hospital-info">
                <h1 class="hospital-name">健康体检中心</h1>
                <p class="hospital-subtitle">Health Examination Center</p>
                <p class="hospital-address">地址：北京市朝阳区健康路123号 | 电话：010-12345678</p>
            </div>
            <div class="report-title">
                <h2>健康体检报告</h2>
                <p class="report-number">报告编号：001</p>
                <p class="report-date">报告日期：2025/07/07</p>
            </div>
        </div>

        <!--个人信息 -->
        <div class="info-section vertical-info center-info">
            <div class="info-row">
                <div class="info-label">姓名：</div>
                <div class="info-value"> 张三 </div>
            </div>
            <div class="info-row">
                <div class="info-label">性别：</div>
                <div class="info-value"> 男 </div>
            </div>
            <div class="info-row">
                <div class="info-label">年龄</div>
                <div class="info-value"> 18 岁 </div>
            </div>
            <div class="info-row">
                <div class="info-label">手机号：</div>
                <div class="info-value"> 186887970893 </div>
            </div>
            <div class="info-row">
                <div class="info-label">出生日期：</div>
                <div class="info-value"> 2020-12-12 </div>
            </div>
            <div class="info-row address-row">
                <div class="info-label">地址：</div>
                <div class="info-value address-value"> 北京紫禁城 </div>
            </div>
        </div>
    </div>
</template>

<script setup>
</script>

<style scoped>
.report-container {
    border: 1px solid #ccc;
    overflow: hidden;
    margin: 10px;
    width: 756px;
    /* 强制分页 */
    page-break-after: always;
}

.report-header {
    text-align: center;
    margin-top: 150px;
    margin-bottom: 40px;
    border-bottom: 2px solid #409eff;
    padding-bottom: 20px;
}

.hospital-name {
    font-size: 28px;
    font-weight: bold;
    color: #409eff;
    margin: 0 0 10px 0;
}

.hospital-subtitle {
    font-size: 16px;
    color: #666;
    margin: 0 0 5px 0;
}

.hospital-address {
    font-size: 14px;
    color: #999;
    margin: 0;
}

.report-title h2 {
    font-size: 24px;
    color: #333;
    margin: 20px 0 10px 0;
}

.report-number,
.report-date {
    font-size: 14px;
    color: #666;
    margin: 5px 0;
}

.info-section {
    max-width: 800px;
    margin: 32px auto 24px auto;
    font-size: 16px;
}

.info-row {
    display: flex;
    align-items: flex-start;
    margin-bottom: 12px;
}

.info-label {
    width: 90px;
    color: #666;
    font-weight: 500;
    text-align: right;
    margin-right: 8px;
    flex-shrink: 0;
}

.info-value {
    flex: 1;
    color: #222;
    word-break: break-all;
    margin-right: 32px;
}

/* 地址字段样式优化 */
.address-row {
    align-items: flex-start;
}

.address-value {
    word-break: break-all;
    white-space: pre-line;
    min-width: 120px;
    max-width: 600px;
}

/* 垂直单列样式优化 */
.info-section.vertical-info {
    max-width: 600px;
    margin: 32px auto 24px auto;
    font-size: 16px;
    display: flex;
    flex-direction: column;
    gap: 0;
}

.info-section.vertical-info .info-row {
    display: flex;
    align-items: flex-start;
    margin-bottom: 12px;
    border-bottom: 1px solid #f0f0f0;
    padding-bottom: 8px;
}

.info-section.vertical-info .info-label {
    width: 90px;
    color: #666;
    font-weight: 500;
    text-align: right;
    margin-right: 8px;
    flex-shrink: 0;
}

.info-section.vertical-info .info-value {
    flex: 1;
    color: #222;
    word-break: break-all;
}

.info-section.vertical-info .address-row {
    align-items: flex-start;
}

.info-section.vertical-info .address-value {
    word-break: break-all;
    white-space: pre-line;
    min-width: 120px;
    max-width: 600px;
}

/* 垂直居中、无下划线、简洁大方 */
.info-section.vertical-info.center-info {
    max-width: 600px;
    min-height: 380px;
    margin: 0 auto;
    font-size: 16px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    /* 垂直居中 */
    align-items: center;
    /* 水平居中 */
    gap: 0;
    padding: 48px 0 32px 0;
}

.info-section.vertical-info.center-info .info-row {
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;
    margin-bottom: 18px;
    border-bottom: none;
    padding-bottom: 0;
    width: 100%;
    max-width: 420px;
}

.info-section.vertical-info.center-info .info-label,
.info-section.vertical-info.center-info .info-value {
    text-align: center;
    justify-content: center;
    align-items: center;
    font-size: 17px;
    color: #222;
    font-weight: 500;
    margin: 0 8px;
    flex-shrink: 0;
}

.info-section.vertical-info.center-info .info-label {
    width: auto;
    color: #666;
    font-weight: 500;
}

.info-section.vertical-info.center-info .info-value {
    flex: none;
    word-break: break-all;
    background: none;
    min-width: 80px;
    max-width: 320px;
}

@media print {
    .report-container {
        border: 0px;
    }
}
</style>