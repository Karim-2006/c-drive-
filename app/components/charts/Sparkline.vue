<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    values: number[]
    width?: number
    height?: number
    color?: string
    fill?: boolean
    strokeWidth?: number
  }>(),
  { width: 120, height: 36, color: '#D4FF54', fill: true, strokeWidth: 1.6 }
)

const uid = useId()
const points = computed(() => {
  if (!props.values.length) return []
  const min = Math.min(...props.values)
  const max = Math.max(...props.values)
  const range = max - min || 1
  const pad = props.strokeWidth
  return props.values.map((value, index) => ({
    x: (index / Math.max(1, props.values.length - 1)) * (props.width - pad * 2) + pad,
    y: props.height - pad - ((value - min) / range) * (props.height - pad * 2)
  }))
})

const linePath = computed(() =>
  points.value.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ')
)

const areaPath = computed(() => {
  if (!points.value.length) return ''
  const first = points.value[0]
  const last = points.value[points.value.length - 1]
  return `${linePath.value} L${last?.x},${props.height} L${first?.x},${props.height} Z`
})
</script>

<template>
  <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" fill="none" aria-hidden="true" class="overflow-visible">
    <defs>
      <linearGradient :id="`spark-${uid}`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="color" stop-opacity="0.35" />
        <stop offset="100%" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path v-if="fill" :d="areaPath" :fill="`url(#spark-${uid})`" />
    <path :d="linePath" :stroke="color" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>
