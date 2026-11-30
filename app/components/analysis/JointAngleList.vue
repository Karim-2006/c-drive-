<script setup lang="ts">
import { computed } from 'vue'
import type { JointAngleResult } from '~/types'

const props = defineProps<{ joints: JointAngleResult[] }>()

const rangeSpan = 90

function position(angle: number, normal: [number, number]) {
  const min = Math.max(0, normal[0] - rangeSpan)
  const max = Math.min(190, normal[1] + rangeSpan)
  return Math.max(2, Math.min(98, ((angle - min) / (max - min)) * 100))
}

function bandStart(normal: [number, number]) {
  const min = Math.max(0, normal[0] - rangeSpan)
  const max = Math.min(190, normal[1] + rangeSpan)
  return ((normal[0] - min) / (max - min)) * 100
}

function bandWidth(normal: [number, number]) {
  const min = Math.max(0, normal[0] - rangeSpan)
  const max = Math.min(190, normal[1] + rangeSpan)
  return ((normal[1] - normal[0]) / (max - min)) * 100
}

const statusMeta: Record<string, { label: string; class: string }> = {
  good: { label: 'In range', class: 'text-positive border-positive/25 bg-positive/10' },
  tight: { label: 'Below range', class: 'text-warning border-warning/25 bg-warning/10' },
  wide: { label: 'Above range', class: 'text-warning border-warning/25 bg-warning/10' }
}

const rows = computed(() => props.joints)
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-line">
    <div class="hidden grid-cols-[1.1fr_0.7fr_1.4fr_0.7fr] gap-3 border-b border-line bg-surface-2 px-3 py-2 text-[10px] uppercase tracking-[0.1em] text-subtle sm:grid">
      <span>Joint</span>
      <span>Measured</span>
      <span>Normal range</span>
      <span class="text-right">Status</span>
    </div>
    <ul class="divide-y divide-line">
      <li v-for="row in rows" :key="row.jointId" class="grid grid-cols-2 gap-2 px-3 py-2.5 sm:grid-cols-[1.1fr_0.7fr_1.4fr_0.7fr] sm:items-center sm:gap-3">
        <div class="min-w-0">
          <p class="truncate text-[12px] font-medium text-ink">{{ row.label }}</p>
          <p class="text-[10px] text-subtle">{{ row.phase }} · {{ row.confidence }}% conf.</p>
        </div>
        <p class="text-right font-display text-[13px] font-semibold text-ink sm:text-left">{{ row.angle }}°</p>
        <div class="col-span-2 sm:col-span-1">
          <div class="relative h-1.5 rounded-full bg-surface-3">
            <span
              class="absolute top-0 h-full rounded-full bg-lime/25"
              :style="{ left: `${bandStart(row.normalRange)}%`, width: `${bandWidth(row.normalRange)}%` }"
            />
            <span
              class="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg"
              :class="row.status === 'good' ? 'bg-lime' : 'bg-warning'"
              :style="{ left: `${position(row.angle, row.normalRange)}%` }"
            />
          </div>
          <p class="mt-1 text-[9px] text-subtle">{{ row.normalRange[0] }}°–{{ row.normalRange[1] }}° typical</p>
        </div>
        <div class="flex justify-end">
          <span class="rounded-full border px-1.5 py-0.5 text-[9px] font-medium" :class="statusMeta[row.status]?.class">
            {{ statusMeta[row.status]?.label }}
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>
