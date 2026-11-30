<script setup lang="ts">
import { computed } from 'vue'
import { getSport } from '~/config/sports'
import { relativeTime } from '~/utils/format'

withDefaults(defineProps<{ limit?: number; title?: string }>(), { limit: 4, title: 'Recent analyses' })

const store = useAnalysisStore()
const items = computed(() => store.recent.slice(0, 4))

const statusMeta: Record<string, { label: string; variant: 'neutral' | 'lime' | 'positive' | 'negative' | 'warning' | 'info'; icon: string }> = {
  processing: { label: 'Processing', variant: 'info', icon: 'loader' },
  queued: { label: 'Queued', variant: 'neutral', icon: 'clock' },
  failed: { label: 'Failed', variant: 'negative', icon: 'alert-circle' },
  completed: { label: 'Ready', variant: 'positive', icon: 'check-circle' },
  demo: { label: 'Demo report', variant: 'warning', icon: 'info' }
}
</script>

<template>
  <div class="rc-card overflow-hidden">
    <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
      <div>
        <h2 class="text-[15px] font-semibold text-ink">{{ title }}</h2>
        <p class="text-[11px] text-subtle">Latest clips and reports</p>
      </div>
      <NuxtLink to="/video" class="inline-flex items-center gap-1 text-[11px] font-medium text-lime-text hover:underline">
        Library
        <AppIcon name="arrow-right" :size="12" />
      </NuxtLink>
    </div>

    <AppEmptyState
      v-if="!items.length"
      compact
      icon="film"
      title="No analyses yet"
      description="Upload or record your first clip to see a report here."
    >
      <AppButton size="sm" to="/analyze" icon="scan">Analyze a video</AppButton>
    </AppEmptyState>

    <ul v-else class="divide-y divide-line">
      <li v-for="item in items" :key="item.id">
        <NuxtLink
          :to="item.status === 'processing' ? '/analyze/processing' : `/analysis/${item.id}`"
          class="group flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2 sm:px-5"
        >
          <span class="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
            <img
              v-if="item.thumbnailUrl"
              :src="item.thumbnailUrl"
              alt=""
              loading="lazy"
              class="absolute inset-0 h-full w-full object-cover opacity-85"
            />
            <template v-else>
              <span class="absolute inset-0 opacity-70" :style="{ background: `radial-gradient(circle at 30% 20%, ${getSport(item.sport)?.accent ?? '#D4FF54'}22, transparent 70%)` }" />
              <SportGlyph :sport="getSport(item.sport)?.icon ?? 'tennis'" :size="20" class="relative text-muted" />
            </template>
          </span>
          <span class="min-w-0 flex-1">
            <span class="flex items-center gap-2">
              <span class="truncate text-[13px] font-medium text-ink">{{ item.strokeName }}</span>
              <span class="text-[11px] text-subtle">· {{ getSport(item.sport)?.name }}</span>
            </span>
            <span class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-subtle">
              <span>{{ relativeTime(item.createdAt) }}</span>
              <AppBadge v-if="statusMeta[item.status]" :variant="statusMeta[item.status]!.variant">
                <AppIcon :name="statusMeta[item.status]!.icon" :size="10" :class="item.status === 'processing' ? 'animate-spin' : ''" />
                {{ statusMeta[item.status]!.label }}
              </AppBadge>
            </span>
          </span>
          <span class="flex shrink-0 items-center gap-2">
            <span v-if="item.overallScore != null" class="font-display text-sm font-semibold text-ink">{{ item.overallScore }}</span>
            <span v-else class="text-[11px] text-subtle">—</span>
            <AppIcon name="chevron-right" :size="15" class="text-subtle transition group-hover:translate-x-0.5" />
          </span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
