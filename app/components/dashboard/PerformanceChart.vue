<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProgressOverview } from '~/types'
import { buildProgressOverview } from '~/data/demo/progress'

const user = useUserStore()
const range = ref<ProgressOverview['range']>('7d')
const ranges: { id: ProgressOverview['range']; label: string }[] = [
  { id: '7d', label: '7D' },
  { id: '1m', label: '1M' },
  { id: '3m', label: '3M' },
  { id: '1y', label: '1Y' }
]

const data = computed(() => buildProgressOverview(range.value, user.profile.primarySport ?? 'tennis'))
const labels = computed(() => data.value.series[0]?.points.map((point) => point.label) ?? [])
const series = computed(() =>
  data.value.series.map((item) => ({
    label: item.label,
    data: item.points.map((point) => point.score),
    color: item.color,
    fill: item.id === 'overall'
  }))
)
const latest = computed(() => data.value.series[0]?.points.at(-1)?.score ?? 0)
const first = computed(() => data.value.series[0]?.points[0]?.score ?? 0)
const change = computed(() => latest.value - first.value)
</script>

<template>
  <div class="rc-card p-4 sm:p-5">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-[15px] font-semibold text-ink">Performance trend</h2>
          <DemoBadge />
        </div>
        <p class="mt-0.5 text-[11px] text-subtle">Overall score across analyses · demonstration series</p>
      </div>
      <div class="flex items-center gap-1 rounded-full border border-line bg-surface-2 p-1">
        <button
          v-for="option in ranges"
          :key="option.id"
          type="button"
          class="rounded-full px-2.5 py-1 text-[11px] font-medium transition"
          :class="range === option.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
          :aria-pressed="range === option.id"
          @click="range = option.id"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <div class="mt-4 flex items-end justify-between gap-3">
      <div class="flex items-baseline gap-2">
        <span class="font-display text-2xl font-semibold text-ink">{{ latest }}</span>
        <span class="text-[11px] text-subtle">current score</span>
      </div>
      <AppBadge :variant="change >= 0 ? 'positive' : 'negative'" :icon="change >= 0 ? 'arrow-up' : 'arrow-down'">
        {{ change >= 0 ? '+' : '' }}{{ change }} over period
      </AppBadge>
    </div>

    <div class="mt-2">
      <LineChart :labels="labels" :series="series" :height="190" :y-min="40" :y-max="100" />
    </div>

    <div class="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
      <span v-for="item in data.series" :key="item.id" class="inline-flex items-center gap-1.5 text-[11px] text-muted">
        <span class="h-1.5 w-3 rounded-full" :style="{ backgroundColor: item.color }" />
        {{ item.label }}
      </span>
      <NuxtLink to="/progress" class="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-lime-text hover:underline">
        Full progress
        <AppIcon name="arrow-right" :size="12" />
      </NuxtLink>
    </div>
  </div>
</template>
