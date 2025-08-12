<template>
    <svg id="bp-plot" width="480" height="290" viewBox="0 0 480 290" xmlns="http://www.w3.org/2000/svg">
        <!-- 背景与标题 -->
        <rect x="0" y="0" width="480" height="280" fill="none" />
        <text x="12" y="10" font-size="11">收缩压（mmHg）</text>
        <text x="400" y="235" font-size="12" text-anchor="end">舒张压（mmHg）</text>

        <!-- 区域矩形（与原图保持一致的坐标与颜色） -->
        <rect x="40" y="20" width="260" height="200" fill="#e62e29" />
        <rect x="40" y="40" width="220" height="180" fill="#ef5450" />
        <rect x="40" y="60" width="200" height="160" fill="#f27744" />
        <rect x="40" y="80" width="180" height="140" fill="#1cc434" />
        <rect x="40" y="100" width="160" height="120" fill="#93ff92" />
        <rect x="40" y="130" width="120" height="90" fill="#29ebc9" />
        <rect x="40" y="20" width="180" height="60" fill="#ffb435" />

        <!-- 图例（可选） -->
        <rect x="320" y="20" width="15" height="15" fill="#e62e29" /><text x="340" y="27.5" font-size="12">三级高血压</text>
        <rect x="320" y="42.5" width="15" height="15" fill="#ef5450" /><text x="340" y="50" font-size="12">二级高血压</text>
        <rect x="320" y="65" width="15" height="15" fill="#f27744" /><text x="340" y="72.5" font-size="12">一级高血压</text>
        <rect x="320" y="87.5" width="15" height="15" fill="#1cc434" /><text x="340" y="95" font-size="12">正常高值</text>
        <rect x="320" y="110" width="15" height="15" fill="#93ff92" /><text x="340" y="117.5" font-size="12">理想血压</text>
        <rect x="320" y="132.5" width="15" height="15" fill="#29ebc9" /><text x="340" y="140" font-size="12">低血压</text>
        <rect x="320" y="155" width="15" height="15" fill="#ffb435" /><text x="340" y="162.5"
            font-size="12">单纯收缩期高血压</text>

        <!-- 轴刻度（与原图基准位置对应） -->
        <text x="20" y="40" font-size="12" text-anchor="middle">180</text>
        <text x="20" y="60" font-size="12" text-anchor="middle">160</text>
        <text x="20" y="80" font-size="12" text-anchor="middle">140</text>
        <text x="20" y="100" font-size="12" text-anchor="middle">120</text>
        <text x="23" y="130" font-size="12" text-anchor="middle">90</text>

        <text x="165" y="235" font-size="12" text-anchor="end">60</text>
        <text x="205" y="235" font-size="12" text-anchor="end">80</text>
        <text x="225" y="235" font-size="12" text-anchor="end">90</text>
        <text x="250" y="235" font-size="12" text-anchor="end">100</text>
        <text x="275" y="235" font-size="12" text-anchor="end">110</text>

        <!-- 箭头指示器（通过 transform 动态定位到 (x,y)） -->
        <g id="pointer" transform="translate(178.5,35)" opacity="0.95">
            <!-- 三角箭头：尖端朝上，(0,0) 即为箭头尖 -->
            <path d="M 0 -15 L -6 0 L 6 0 Z" fill="#d739e5" />
            <!-- 小心心圆点，便于聚焦视觉 -->
            <circle cx="0" cy="0" r="2.5" fill="#d739e5" />
        </g>
    </svg>
</template>

<script setup>

const propd = defineProps({
  systolicPressure: {
    type: Number,
    default: 0
  },
  diastolicPressure: {
    type: Number,
    default: 0
  },
})
function xyFromBP(sbp, dbp) {
    // 约束到绘图区
    const x = 2.2 * dbp + 33; 
    const y = 220 - sbp;
    // 限制在主图区域内，避免超出
    return {
        x: Math.max(40, Math.min(300, x)),
        y: Math.max(20, Math.min(220, y))
    };
}

// 设置血压: 收缩压、舒张压
function setBP(sbp, dbp) {
    const p = document.getElementById('pointer');
    const { x, y } = xyFromBP(Number(sbp), Number(dbp));
    // 修正：箭头尖端在 (x, y)，箭头图形的中心在尖端往下 15px
    const arrowOffsetY = 6; // 如果想尖端正好落在点上，这里是 0
    const arrowOffsetX = -8; // 横向可以调
    p.setAttribute('transform', `translate(${(x + arrowOffsetX).toFixed(2)},${(y + arrowOffsetY).toFixed(2)})`);
}

onMounted(() => {
  setBP(propd.systolicPressure, propd.diastolicPressure);
})

</script>

<style scoped></style>