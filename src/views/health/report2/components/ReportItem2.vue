<template>
    <div class="report-container">
        <div class="checkup-item">
            <h4 class="checkup-title">血压检查</h4>
            <el-row :gutter="20">
                <el-col :span="8">
                    <div class="result-item">
                        <label>收缩压：</label>
                        <span class="value">100 mmHg</span>
                        <span class="status" :class="getStatusClass()">
                            正常
                        </span>
                    </div>
                </el-col>
                <el-col :span="8">
                    <div class="result-item">
                        <label>舒张压：</label>
                        <span class="value">99 mmHg</span>
                        <span class="status" :class="getStatusClass()">
                            正常
                        </span>
                    </div>
                </el-col>
                <el-col :span="7">
                    <div class="result-item">
                        <label>心率：</label>
                        <span class="value">99 次/分</span>
                        <span class="status" :class="getStatusClass()">
                            正常
                        </span>
                    </div>
                </el-col>
            </el-row>
            <div class="bp-range">
                <img src="@/assets/images/bp_range.svg" />
            </div>
            <div class="ai-suggestion">
                <label>AI建议：</label>
                <span>各项检查指标基本正常，建议保持健康的生活方式。健康管理是通过系统监测疾病危险因素，评估发病风险，实施有针对性的预防性干预措施，以延缓、阻断、甚至逆转疾病的发生和发展，实现维护健康的目的。完整的健康管理应包
                    括采集个人健康信息(如健康体检)、进行健康及疾病风险评估、实施健康干预三个基本步骤。其核心是以调动多方面的积极性为宗旨，对您的健康危险因素进行全面管理。例如，研究
                    表明，90%的冠心病发病由9种可改善的危险因素(血脂异常、吸烟、糖尿病、高血压、腹型肥胖、精神压力，营养不良、缺乏体力活动和过量饮酒)造成，而通过科学评估和管理这些危险
                    因素就能避免80%的冠心病发生。
                    健康管理是通过系统监测疾病危险因素，评估发病风险，实施有针对性的预防性干预措施，以延缓、阻断、甚至逆转疾病的发生和发展，实现维护健康的目的。完整的健康管理应包
                    括采集个人健康信息(如健康体检)、进行健康及疾病风险评估、实施健康干预三个基本步骤。其核心是以调动多方面的积极性为宗旨，对您的健康危险因素进行全面管理。例如，研究
                    表明，90%的冠心病发病由9种可改善的危险因素(血脂异常、吸烟、糖尿病、高血压、腹型肥胖、精神压力，营养不良、缺乏体力活动和过量饮酒)造成，而通过科学评估和管理这些危险
                    因素就能避免80%的冠心病发生。
                    括采集个人健康信息(如健康体检)、进行健康及疾病风险评估、实施健康干预三个基本步骤。其核心是以调动多方面的积极性为宗旨，对您的健康危险因素进行全面管理。例如，研究
                    表明，90%的冠心病发病由9种可改善的危险因素(血脂异常、吸烟、糖尿病、高血压、腹型肥胖、精神压力，营养不良、缺乏体力活动和过量饮酒)造成，而通过科学评估和管理这些危险
                    因素就能避免80%的冠心病发生。
                    健康管理是通过系统监测疾病危险因素，评估发病风险，实施有针对性的预防性干预措施，以延缓、阻断、甚至逆转疾病的发生和发展，实现维护健康的目的。完整的健康管理应包
                    括采集个人健康信息(如健康体检)、进行健康及疾病风险评估、实施健康干预三个基本步骤。其核心是以调动多方面的积极性为宗旨，对您的健康危险因素进行全面管理。例如，研究
                    表明，90%的冠心病发病由9种可改善的危险因素(血脂异常、吸烟、糖尿病、高血压、腹型肥胖、精神压力，营养不良、缺乏体力活动和过量饮酒)造成，而通过科学评估和管理这些危险
                    因素就能避免80%的冠心病发生。
                </span>
            </div>
        </div>

    </div>
</template>

<script setup>

import '@/assets/styles/report-module.css';


const props = defineProps({
    title: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        default: ''
    },

})

function getStatusClass() {
    return 'status-normal';
}

</script>

<style>
@media print {
    .report-container {
        border: 0px;
    }
}
</style>