<template>
  <div class="empty-bubbles" ref="wrapRef">
    <canvas ref="canvasRef"></canvas>
    <div class="center-text">{{ text }}</div>
  </div>
</template>

<script setup>
import i18n from '@/language';
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';

const props = defineProps({
  text: { type: String, default: i18n.global.t('index.noData') },
  bubbleCount: { type: Number, default: 60 },
  colors: { type: Array, default: () => ['#91cc75', '#fac858', '#ee6666', '#73c0de', '#5470c6', '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc'] },
  maxRadius: { type: Number, default: 40 },
  minRadius: { type: Number, default: 10 },
  speedMin: { type: Number, default: 0.1 },
  speedMax: { type: Number, default: 1.5 },
  opacity: { type: Number, default: 0.35 }
})

const wrapRef = ref(null)
const canvasRef = ref(null)
let ctx = null
let rafId = null
let bubbles = []
let resizeObserver = null

function rand(min, max) {
  return Math.random() * (max - min) + min
}

function createBubbles(width, height) {
  const arr = []
  const maxAttempts = props.bubbleCount * 50
  let attempts = 0
  while (arr.length < props.bubbleCount && attempts < maxAttempts) {
    attempts++
    const r = rand(props.minRadius, props.maxRadius)
    const candidate = {
      x: rand(r, width - r),
      y: rand(r, height - r),
      r,
      color: props.colors[arr.length % props.colors.length],
      vy: -rand(props.speedMin, props.speedMax),
      vx: rand(-0.3, 0.3),
      alpha: props.opacity * rand(0.7, 1)
    }
    const padding = 8
    let ok = true
    for (let j = 0; j < arr.length; j++) {
      const b = arr[j]
      const dx = candidate.x - b.x
      const dy = candidate.y - b.y
      const dist2 = dx * dx + dy * dy
      const minDist = candidate.r + b.r + padding
      if (dist2 < minDist * minDist) { ok = false; break }
    }
    if (ok) arr.push(candidate)
  }
  // 若因密度较大不足数量，补充少量小尺寸气泡
  while (arr.length < props.bubbleCount) {
    const r = props.minRadius
    arr.push({
      x: rand(r, width - r),
      y: rand(r, height - r),
      r,
      color: props.colors[arr.length % props.colors.length],
      vy: -rand(props.speedMin, props.speedMax),
      vx: rand(-0.3, 0.3),
      alpha: props.opacity * 0.8
    })
  }
  bubbles = arr
}

function draw() {
  const canvas = canvasRef.value
  if (!canvas) return
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  for (const b of bubbles) {
    ctx.beginPath()
    ctx.strokeStyle = hexToRgba(b.color, b.alpha)
    ctx.lineWidth = 2
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
    ctx.stroke()
    b.y += b.vy
    b.x += b.vx
    if (b.y + b.r < 0) {
      b.y = height + b.r
      b.x = rand(0, width)
    }
    if (b.x - b.r > width) b.x = -b.r
    if (b.x + b.r < 0) b.x = width + b.r
  }
  rafId = requestAnimationFrame(draw)
}

function hexToRgba(hex, alpha) {
  const c = hex.replace('#', '')
  const bigint = parseInt(c, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function resizeCanvas() {
  const canvas = canvasRef.value
  const wrap = wrapRef.value
  if (!canvas || !wrap) return
  const rect = wrap.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.max(1, Math.floor(rect.width * dpr))
  canvas.height = Math.max(1, Math.floor(rect.height * dpr))
  canvas.style.width = rect.width + 'px'
  canvas.style.height = rect.height + 'px'
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  createBubbles(rect.width, rect.height)
}

onMounted(async () => {
  await nextTick()
  ctx = canvasRef.value.getContext('2d')
  resizeCanvas()
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(() => resizeCanvas())
    wrapRef.value && resizeObserver.observe(wrapRef.value)
  } else {
    window.addEventListener('resize', resizeCanvas)
  }
  rafId = requestAnimationFrame(draw)
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
  if (resizeObserver) resizeObserver.disconnect()
})

watch(() => [props.bubbleCount, props.maxRadius, props.minRadius], () => resizeCanvas())
</script>

<style scoped>
.empty-bubbles {
  position: relative;
  width: 100%;
  height: 97%;
  overflow: hidden;
  background: #f5f5f3;
  border-radius: 5px;
}
canvas {
  display: block;
}
.center-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #909399;
  font-size: 16px;
}
</style>


