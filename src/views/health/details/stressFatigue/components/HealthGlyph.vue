<template>
  <span class="health-glyph" :style="glyphStyle" aria-hidden="true">
    <svg viewBox="0 0 64 64" role="presentation">
      <polygon class="glyph-halo" points="32,2 57,17 57,47 32,62 7,47 7,17" />
      <polygon class="glyph-frame" points="32,6 53,19 53,45 32,58 11,45 11,19" />
      <circle class="node node-top" cx="32" cy="6" r="2" />
      <circle class="node node-side" cx="53" cy="45" r="1.5" />

      <g v-if="kind === 'eye'" class="glyph-line">
        <path d="M17 32c7-9 23-9 30 0-7 9-23 9-30 0Z" />
        <circle cx="32" cy="32" r="6" /><circle class="glyph-fill" cx="34" cy="30" r="2" />
      </g>
      <g v-else-if="kind === 'brain'" class="glyph-line">
        <path d="M31 18c-7-5-14 1-12 8-5 4-2 12 3 13-1 7 7 10 11 5V21c0-2-1-3-2-3Zm2 3v23c4 5 12 2 11-5 5-1 8-9 3-13 2-7-5-13-12-8" />
        <path d="M22 28c4-1 7 1 9 4m11-4c-4-1-7 1-9 4m-10 7c3-2 5-1 8 1m10-1c-3-2-5-1-8 1" />
      </g>
      <g v-else-if="kind === 'heart'" class="glyph-line">
        <path d="M32 47C15 37 15 23 24 21c5-1 8 4 8 4s3-5 8-4c9 2 9 16-8 26Z" />
        <path d="M19 33h7l3-6 5 12 4-6h7" />
      </g>
      <g v-else-if="kind === 'focus'" class="glyph-line">
        <circle cx="32" cy="32" r="10" /><circle class="glyph-fill" cx="32" cy="32" r="3" />
        <path d="M32 15v7m17 10h-7M32 49v-7M15 32h7" />
      </g>
      <g v-else-if="kind === 'shield'" class="glyph-line">
        <path d="M32 16 45 22v10c0 9-6 14-13 17-7-3-13-8-13-17V22l13-6Z" />
        <path d="m25 32 5 5 9-10" />
      </g>
      <g v-else-if="kind === 'balance'" class="glyph-line">
        <path d="M32 18v27M20 23h24M25 46h14" />
        <path d="M20 23 15 36h10l-5-13Zm24 0-5 13h10l-5-13Z" />
        <circle class="glyph-fill" cx="32" cy="18" r="2" />
      </g>
      <g v-else-if="kind === 'spark'" class="glyph-line">
        <path d="m32 16 4 12 12 4-12 4-4 12-4-12-12-4 12-4 4-12Z" />
        <circle class="glyph-fill" cx="32" cy="32" r="2" />
      </g>
      <g v-else-if="kind === 'orbit'" class="glyph-line">
        <ellipse cx="32" cy="32" rx="17" ry="7" />
        <ellipse cx="32" cy="32" rx="17" ry="7" transform="rotate(60 32 32)" />
        <ellipse cx="32" cy="32" rx="17" ry="7" transform="rotate(120 32 32)" />
        <circle class="glyph-fill" cx="32" cy="32" r="3" /><circle class="glyph-fill" cx="47" cy="29" r="2" />
      </g>
      <g v-else-if="kind === 'breath'" class="glyph-line">
        <path d="M16 24c8-6 12 6 20 0s12 6 16 0M12 32c8-6 12 6 20 0s12 6 20 0M16 40c8-6 12 6 20 0s12 6 16 0" />
      </g>
      <g v-else-if="kind === 'compass'" class="glyph-line">
        <circle cx="32" cy="32" r="16" /><path class="glyph-fill" d="m37 21-3 12-12 6 6-12 9-6Z" /><circle cx="32" cy="32" r="2" />
      </g>
      <g v-else-if="kind === 'sun'" class="glyph-line">
        <circle cx="32" cy="32" r="8" /><path d="M32 15v7m0 20v7M15 32h7m20 0h7M20 20l5 5m14 14 5 5m0-24-5 5M25 39l-5 5" />
      </g>
      <g v-else-if="kind === 'moon'" class="glyph-line">
        <path d="M42 43c-12 5-23-6-19-18 2-5 6-8 11-9-6 11 0 22 12 23-1 2-2 3-4 4Z" />
        <path d="m43 19 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z" />
      </g>
      <g v-else-if="kind === 'posture'" class="glyph-line">
        <circle cx="32" cy="21" r="5" /><path d="M32 26v12M20 31c7 5 17 5 24 0M32 38l-8 11m8-11 8 11" />
      </g>
      <g v-else-if="kind === 'leaf'" class="glyph-line">
        <path d="M18 45c0-17 13-27 29-27 0 16-10 29-29 27Z" /><path d="M20 43 42 22M29 35l-1-9m6 3 9 1" />
      </g>
      <g v-else class="glyph-line">
        <circle cx="32" cy="33" r="14" /><path d="M32 25v9l7 4M25 16h14" /><circle class="glyph-fill" cx="32" cy="33" r="2" />
      </g>
    </svg>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  kind: { type: String, default: 'clock' },
  color: { type: String, default: '#0aa6c2' },
  size: { type: [Number, String], default: 42 },
  glow: { type: Boolean, default: false }
})

const alphaColor = (value, alpha) => {
  const matched = String(value).match(/^#([\da-f]{6})$/i)
  if (!matched) return `rgba(10, 166, 194, ${alpha})`
  const number = Number.parseInt(matched[1], 16)
  return `rgba(${number >> 16}, ${(number >> 8) & 255}, ${number & 255}, ${alpha})`
}

const glyphStyle = computed(() => ({
  '--glyph-color': props.color,
  '--glyph-soft': alphaColor(props.color, .09),
  '--glyph-border': alphaColor(props.color, .30),
  '--glyph-size': `${Number(props.size) || 42}px`,
  '--glyph-glow': props.glow ? `0 0 18px ${alphaColor(props.color, .34)}` : '0 5px 14px rgba(35, 91, 111, .12)'
}))
</script>

<style scoped>
.health-glyph { display: inline-grid; width: var(--glyph-size); height: var(--glyph-size); flex: 0 0 var(--glyph-size); place-items: center; filter: drop-shadow(var(--glyph-glow)); }
svg { width: 100%; height: 100%; overflow: visible; }
.glyph-halo { fill: var(--glyph-soft); stroke: var(--glyph-border); stroke-width: 1; }
.glyph-frame { fill: rgba(255, 255, 255, .72); stroke: var(--glyph-color); stroke-width: 1.25; }
.glyph-line { fill: none; stroke: var(--glyph-color); stroke-width: 2.1; stroke-linecap: round; stroke-linejoin: round; }
.glyph-fill, .node { fill: var(--glyph-color); stroke: none; }
.node-side { opacity: .65; }
</style>
