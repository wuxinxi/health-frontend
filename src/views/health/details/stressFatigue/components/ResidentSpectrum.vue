<template>
  <section
    v-if="items.length"
    class="resident-spectrum"
    :class="{ 'is-compact': compact }"
    aria-label="十二维心理状态表现"
  >
    <header v-if="!compact" class="spectrum-header">
      <div>
        <span>MENTAL STATE SPECTRUM · 状态画像</span>
        <h2>十二维心理状态表现</h2>
        <p>
          用十二个状态维度呈现本次可见表现，帮助您快速找到更值得关注的方向。
        </p>
      </div>
      <HealthGlyph kind="brain" color="#7868d8" :size="54" />
    </header>

    <div class="spectrum-grid">
      <article
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="spectrum-item"
        :style="{ '--accent': item.color, '--score': `${item.value * 3.6}deg` }"
      >
        <div
          class="score-orbit"
          role="meter"
          :aria-label="item.label"
          :aria-valuenow="item.value"
          :aria-valuemin="0"
          :aria-valuemax="100"
        >
          <div class="score-core">
            <HealthGlyph
              :kind="item.icon"
              :color="item.color"
              :size="compact ? 24 : 34"
            />
            <strong>{{ item.value.toFixed(1) }}</strong>
            <small v-if="!compact">{{ item.level }}</small>
          </div>
        </div>
        <h3>{{ item.label }}</h3>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import HealthGlyph from "./HealthGlyph.vue";

// 默认保留原心理详情；岗检只复用圆环和图标，不重复显示长标题、说明和等级。
const props = defineProps({
  spectrum: { type: Array, default: () => [] },
  compact: { type: Boolean, default: false },
});
const colors = ["#09a6c2", "#7868d8", "#2ca881", "#e39a2d"];

const resolveIcon = (label, index) => {
  const value = String(label || "").toLowerCase();
  if (/眼|眨|eye|blink/.test(value)) return "eye";
  if (/疲劳|睡眠|休息|fatigue|sleep/.test(value)) return "moon";
  if (/压力|心理|认知|stress/.test(value)) return "brain";
  if (/心率|脉|heart|pulse/.test(value)) return "heart";
  if (/警觉|专注|注意|alert|focus/.test(value)) return "focus";
  if (/稳定|安全|stable/.test(value)) return "shield";
  if (/平衡|协调|balance/.test(value)) return "balance";
  if (/表情|情绪|活力|expression|emotion/.test(value)) return "spark";
  if (/一致|同步|综合|consistency/.test(value)) return "orbit";
  if (/呼吸|波动|变化|breath|wave/.test(value)) return "breath";
  if (/方向|正面|朝向|direction|frontal/.test(value)) return "compass";
  if (/姿态|头姿|体态|posture|pose/.test(value)) return "posture";
  return [
    "eye",
    "brain",
    "heart",
    "focus",
    "shield",
    "balance",
    "spark",
    "orbit",
    "breath",
    "compass",
    "sun",
    "moon",
  ][index % 12];
};

const items = computed(() =>
  props.spectrum
    .map((item, index) => ({
      label: item?.label,
      value: Number(item?.value),
      icon: resolveIcon(item?.label, index),
      color: props.compact
        ? item?.known === false
          ? "#8491a5"
          : item?.attention
            ? "#d99024"
            : colors[index % 3]
        : colors[index % colors.length],
    }))
    .filter((item) => item.label && Number.isFinite(item.value))
    .slice(0, 12)
    .map((item) => {
      const value = Math.max(0, Math.min(100, item.value));
      return {
        ...item,
        value,
        level: value >= 67 ? "表现较高" : value >= 34 ? "表现中等" : "表现较低",
      };
    }),
);
</script>

<style scoped lang="scss">
.resident-spectrum {
  position: relative;
  overflow: hidden;
  padding: 28px 30px 30px;
  border: 1px solid #b9e0e9;
  border-radius: 20px;
  background:
    linear-gradient(rgba(15, 145, 174, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(15, 145, 174, 0.045) 1px, transparent 1px),
    radial-gradient(
      circle at 93% 5%,
      rgba(120, 104, 216, 0.1),
      transparent 32%
    ),
    linear-gradient(135deg, #fff 0%, #f0fbfd 58%, #f8f6ff 100%);
  background-size:
    36px 36px,
    36px 36px,
    auto,
    auto;
  box-shadow: 0 14px 34px rgba(34, 100, 122, 0.1);
}

.spectrum-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(52, 138, 162, 0.2);

  span {
    color: #7868d8;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.8px;
  }
  h2 {
    margin: 7px 0 5px;
    color: #17354b;
    font-size: 23px;
  }
  p {
    margin: 0;
    color: #688291;
    font-size: 13px;
    line-height: 1.7;
  }
}

.spectrum-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 24px 14px;
  padding-top: 26px;
}

.spectrum-item {
  min-width: 0;
  text-align: center;
}
.score-orbit {
  position: relative;
  width: min(116px, 100%);
  margin: auto;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background-color: #dcecf1;
  background: conic-gradient(
    var(--accent) 0 var(--score),
    #dcecf1 var(--score) 360deg
  );
  box-shadow:
    0 8px 20px rgba(41, 100, 121, 0.12),
    0 0 0 1px rgba(255, 255, 255, 0.9);
}
.score-orbit::before {
  position: absolute;
  inset: 7px;
  border: 1px solid rgba(117, 173, 189, 0.3);
  border-radius: 50%;
  background: linear-gradient(145deg, #fff, #f4fafc);
  content: "";
}
.score-core {
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: center;
}
.score-core strong {
  margin-top: -2px;
  color: #17354b;
  font-size: 19px;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.score-core small {
  margin-top: 3px;
  color: var(--accent);
  font-size: 9px;
}
.spectrum-item h3 {
  margin: 10px 0 0;
  overflow: hidden;
  color: #36596c;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 1100px) {
  .spectrum-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .resident-spectrum {
    padding: 22px 14px 24px;
    border-radius: 17px;
  }
  .spectrum-header {
    gap: 8px;
    h2 {
      font-size: 21px;
    }
    p {
      font-size: 12px;
    }
  }
  .spectrum-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px 8px;
    padding-top: 22px;
  }
  .score-orbit {
    width: min(98px, 100%);
  }
  .score-core strong {
    font-size: 17px;
  }
  .spectrum-item h3 {
    font-size: 11px;
  }
}

@media print {
  .resident-spectrum {
    break-inside: avoid;
    box-shadow: none;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
}

/* 按所在内容区域换列，侧栏、弹窗和 H5 均不依赖浏览器总宽度。 */
.resident-spectrum.is-compact {
  container-type: inline-size;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overflow: visible;

  .spectrum-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 24px 12px;
    padding-top: 0;
  }
  .score-orbit {
    width: min(84px, 100%);
  }
  .score-orbit::before {
    inset: 4px;
    border: 0;
  }
  .score-core strong {
    margin-top: 0;
    font-size: 20px;
  }
  .spectrum-item h3 {
    min-height: 40px;
    margin: 9px 0 0;
    overflow: visible;
    white-space: normal;
    overflow-wrap: anywhere;
    color: #17354b;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
  }
}
@container (max-width: 840px) {
  .resident-spectrum.is-compact .spectrum-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@container (max-width: 560px) {
  .resident-spectrum.is-compact .spectrum-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px 10px;
  }
}
@container (max-width: 290px) {
  .resident-spectrum.is-compact .spectrum-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
