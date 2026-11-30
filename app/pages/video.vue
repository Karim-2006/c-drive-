<script setup lang="ts">
import { computed, ref } from 'vue'
import { getSport } from '~/config/sports'
import { formatDate, formatDuration, formatBytes } from '~/utils/format'
import type { SportId } from '~/types'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Video library' })

const store = useAnalysisStore()
const toast = useToast()
const filter = ref<SportId | 'all'>('all')
const query = ref('')

const sportFilters = computed(() => [
  { id: 'all' as const, label: 'All sports' },
  ...['tennis', 'badminton', 'table-tennis', 'pickleball', 'squash'].map((id) => ({ id: id as SportId, label: getSport(id)?.name ?? id }))
])

const items = computed(() =>
  store.recent
    .filter((item) => filter.value === 'all' || item.sport === filter.value)
    .filter((item) => {
      if (!query.value.trim()) return true
      const term = query.value.trim().toLowerCase()
      return item.strokeName.toLowerCase().includes(term) || (getSport(item.sport)?.name.toLowerCase().includes(term) ?? false)
    })
)

function remove(id: string) {
  store.deleteSummary(id)
  toast.info('Removed from library', 'The demonstration report stays available only until you leave this session.')
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Library"
      title="Video library"
      description="Every clip you have submitted, with its report status. Demonstration reports have no stored video."
    >
      <template #actions>
        <AppButton to="/analyze" icon="scan">New analysis</AppButton>
      </template>
    </PageHeader>

    <div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div class="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <button
          v-for="option in sportFilters"
          :key="option.id"
          type="button"
          class="shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
          :class="filter === option.id ? 'border-lime/40 bg-lime-soft text-lime-text' : 'border-line bg-surface text-muted hover:text-ink'"
          @click="filter = option.id"
        >
          {{ option.label }}
        </button>
      </div>
      <div class="relative">
        <AppIcon name="search" :size="15" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
        <input
          v-model="query"
          type="search"
          placeholder="Search strokes"
          aria-label="Search analyses"
          class="h-10 w-full rounded-full border border-line bg-[var(--rc-input)] pl-9 pr-3 text-[13px] text-ink placeholder:text-subtle/80 focus:border-lime/50 focus:outline-none sm:w-56"
        />
      </div>
    </div>

    <AppEmptyState
      v-if="!items.length"
      icon="film"
      title="No clips match this filter"
      description="Try another sport, clear the search, or analyze a new clip."
    >
      <AppButton to="/analyze" icon="scan">Analyze a video</AppButton>
    </AppEmptyState>

    <div v-else class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="item in items" :key="item.id" class="rc-card overflow-hidden">
        <NuxtLink :to="`/analysis/${item.id}`" class="block">
          <div class="relative aspect-video w-full overflow-hidden bg-[#0a0d10]">
            <img v-if="item.thumbnailUrl" :src="item.thumbnailUrl" alt="" class="h-full w-full object-cover opacity-80" loading="lazy" />
            <div v-else class="absolute inset-0 bg-grid-fade bg-grid" aria-hidden="true" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div class="absolute inset-0 grid place-items-center">
              <span class="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur">
                <AppIcon name="play" :size="18" class="ml-0.5" />
              </span>
            </div>
            <div class="absolute left-2.5 top-2.5 flex gap-1.5">
              <SportBadge :sport-id="item.sport" />
              <DemoBadge v-if="item.isDemo" label="Demo" compact />
            </div>
            <div class="absolute bottom-2.5 right-2.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white/80">
              {{ item.overallScore != null ? `${item.overallScore}/100` : '—' }}
            </div>
          </div>
        </NuxtLink>

        <div class="p-3.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h3 class="truncate text-[13px] font-semibold text-ink">{{ item.strokeName }}</h3>
              <p class="text-[11px] text-subtle">{{ formatDate(item.createdAt) }}</p>
            </div>
            <AppBadge :variant="item.status === 'failed' ? 'negative' : item.status === 'processing' ? 'info' : 'neutral'">
              {{ item.status === 'demo' ? 'Report' : item.status }}
            </AppBadge>
          </div>
          <div class="mt-2.5 flex items-center gap-2">
            <AppButton size="sm" variant="secondary" :to="`/analysis/${item.id}`" icon-right="arrow-right">Open</AppButton>
            <AppButton size="icon-sm" variant="ghost" icon="trash" :aria-label="`Remove ${item.strokeName}`" @click="remove(item.id)" />
          </div>
        </div>
      </article>
    </div>

    <div class="mt-6 rounded-xl border border-line bg-surface-2 p-3 text-[11px] leading-relaxed text-subtle">
      <span class="font-medium text-muted">Storage note:</span> clips and reports here are demonstration fixtures. When the
      upload and results APIs are connected, this library will list real clips with plan-based retention.
    </div>
  </div>
</template>
