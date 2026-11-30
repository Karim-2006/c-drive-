<script setup lang="ts">
import { computed } from 'vue'
import type { PoseFrame } from '~/types'

const props = withDefaults(
  defineProps<{
    frames: PoseFrame[]
    progress: number
    color?: string
    showLabels?: boolean
  }>(),
  { progress: 0, color: '#D4FF54', showLabels: false }
)

const BONES: [string, string][] = [
  ['head', 'neck'],
  ['neck', 'shoulder_l'],
  ['neck', 'shoulder_r'],
  ['shoulder_l', 'elbow_l'],
  ['shoulder_r', 'elbow_r'],
  ['elbow_l', 'wrist_l'],
  ['elbow_r', 'wrist_r'],
  ['wrist_r', 'racket'],
  ['shoulder_l', 'hip_l'],
  ['shoulder_r', 'hip_r'],
  ['hip_l', 'hip_r'],
  ['hip_l', 'knee_l'],
  ['hip_r', 'knee_r'],
  ['knee_l', 'ankle_l'],
  ['knee_r', 'ankle_r']
]

const JOINTS = ['head', 'neck', 'shoulder_l', 'shoulder_r', 'elbow_l', 'elbow_r', 'wrist_l', 'wrist_r', 'hip_l', 'hip_r', 'knee_l', 'knee_r', 'ankle_l', 'ankle_r', 'racket']

const current = computed<Record<string, [number, number]>>(() => {
  const frames = props.frames
  if (!frames.length) return {}
  const clamped = Math.max(0, Math.min(1, props.progress))
  const position = clamped * (frames.length - 1)
  const lowerIndex = Math.floor(position)
  const upperIndex = Math.min(frames.length - 1, lowerIndex + 1)
  const mix = position - lowerIndex
  const lower = frames[lowerIndex]?.joints ?? {}
  const upper = frames[upperIndex]?.joints ?? lower
  const result: Record<string, [number, number]> = {}
  for (const joint of JOINTS) {
    const a = lower[joint] ?? upper[joint]
    const b = upper[joint] ?? a
    if (!a || !b) continue
    result[joint] = [a[0] + (b[0] - a[0]) * mix, a[1] + (b[1] - a[1]) * mix]
  }
  return result
})

const points = computed(() => {
  const pct = (value: number) => `${(value * 100).toFixed(2)}%`
  return Object.fromEntries(
    Object.entries(current.value).map(([joint, [x, y]]) => [joint, { left: pct(x), top: pct(y) }])
  ) as Record<string, { left: string; top: string }>
})
</script>

<template>
  <svg class="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <line
      v-for="([from, to], index) in BONES"
      :key="`${from}-${to}-${index}`"
      :x1="(current[from]?.[0] ?? 0) * 100"
      :y1="(current[from]?.[1] ?? 0) * 100"
      :x2="(current[to]?.[0] ?? 0) * 100"
      :y2="(current[to]?.[1] ?? 0) * 100"
      :stroke="color"
      stroke-width="0.7"
      stroke-linecap="round"
      opacity="0.85"
      vector-effect="non-scaling-stroke"
    />
    <g v-for="joint in JOINTS" :key="joint">
      <circle
        v-if="points[joint]"
        :cx="(current[joint]?.[0] ?? 0) * 100"
        :cy="(current[joint]?.[1] ?? 0) * 100"
        r="1.1"
        :fill="joint === 'racket' ? '#FFFFFF' : color"
        vector-effect="non-scaling-stroke"
      />
    </g>
  </svg>
</template>
