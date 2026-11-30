<script setup lang="ts">
import type { MetricResult } from '~/types'
import { signed } from '~/utils/format'

defineProps<{ metrics: MetricResult[] }>()

const tone = (score: number) => (score >= 80 ? 'lime' : score >= 65 ? 'info' : 'warning')
const confidenceTone = (confidence: number) =>
  confidence >= 80 ? 'text-positive' : confidence >= 65 ? 'text-warning' : 'text-negative'
</script>

<template>
  <div class="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
    <div
      v-for="metric in metrics"
      :key="metric.id"
      class="rounded-xl border border-line bg-surface p-3 transition hover:border-line-strong"
    >
      <div class="flex items-start justify-between gap-2">
        <p class="text-[11px] font-medium uppercase tracking-[0.08em] text-subtle">{{ metric.label }}</p>
        <span class="shrink-0 text-[10px] font-medium" :class="confidenceTone(metric.confidence)">
          {{ metric.confidence }}%
        </span>
      </div>
      <div class="mt-2 flex items-baseline gap-1">
        <span class="font-display text-xl font-semibold text-ink">{{ metric.value }}</span>
        <span class="text-[11px] text-subtle">{{ metric.unit }}</span>
        <span
          v-if="metric.delta !== undefined"
          class="ml-auto text-[10px] font-medium"
          :class="metric.delta >= 0 ? 'text-positive' : 'text-negative'"
        >
          {{ signed(metric.delta) }}
        </span>
      </div>
      <div class="mt-2">
        <MeterBar :label="`Score ${metric.score}`" :value="metric.score" :max="100" :tone="tone(metric.score)" size="sm" />
      </div>
      <p class="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-subtle">{{ metric.note }}</p>
    </div>
  </div>
</template>
