<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    max?: number
    size?: number
    stroke?: number
    label?: string
    caption?: string
    delta?: number | null
    tone?: 'lime' | 'info' | 'warning' | 'negative'
    showValue?: boolean
  }>(),
  { max: 100, size: 132, stroke: 9, tone: 'lime', showValue: true, delta: null }
)

const uid = useId()
const radius = computed(() => (props.size - props.stroke) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
const progress = computed(() => Math.max(0, Math.min(1, props.value / props.max)))
const dash = computed(() => `${circumference.value * progress.value} ${circumference.value}`)
const tones: Record<string, string> = {
  lime: '#D4FF54',
  info: '#6FA8FF',
  warning: '#FFB84D',
  negative: '#FF6B6B'
}
</script>

<template>
  <div class="relative inline-flex items-center justify-center" :style="{ width: `${size}px`, height: `${size}px` }">
    <svg :width="size" :height="size" class="-rotate-90" aria-hidden="true">
      <defs>
        <linearGradient :id="`grad-${uid}`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" :stop-color="tones[tone]" stop-opacity="0.95" />
          <stop offset="100%" :stop-color="tones[tone]" stop-opacity="0.55" />
        </linearGradient>
      </defs>
      <circle :cx="size / 2" :cy="size / 2" :r="radius" fill="none" stroke="var(--rc-surface-3)" :stroke-width="stroke" />
      <circle
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        :stroke="`url(#grad-${uid})`"
        :stroke-width="stroke"
        stroke-linecap="round"
        :stroke-dasharray="dash"
        class="transition-[stroke-dasharray] duration-700 ease-smooth"
      />
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
      <template v-if="showValue">
        <span class="font-display font-semibold leading-none text-ink" :style="{ fontSize: `${size * 0.26}px` }">
          {{ Math.round(value) }}
        </span>
        <span v-if="label" class="mt-1 text-2xs uppercase tracking-[0.14em] text-subtle">{{ label }}</span>
        <span v-if="delta !== null && delta !== undefined" class="mt-1 text-[11px] font-medium" :class="delta >= 0 ? 'text-positive' : 'text-negative'">
          {{ delta > 0 ? '+' : '' }}{{ delta }}
        </span>
      </template>
      <span v-else-if="caption" class="text-xs text-subtle">{{ caption }}</span>
    </div>
  </div>
</template>
