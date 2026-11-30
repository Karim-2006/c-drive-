<script setup lang="ts">
import { computed, ref } from 'vue'
import { buildProgressOverview, demoStrokeMetrics, demoConsistency } from '~/data/demo/progress'
import { getSport } from '~/config/sports'
import { formatDate } from '~/utils/format'
import type { ProgressOverview, SportId } from '~/types'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Progress' })

const user = useUserStore()
const store = useAnalysisStore()

const sportId = ref<SportId>(user.profile.primarySport ?? 'tennis')
const range = ref<ProgressOverview['range']>('3m')
const strokeFilter = ref('all')

const ranges: { id: ProgressOverview['range']; label: string }[] = [
  { id: '7d', label: '7 days' },
  { id: '1m', label: '1 month' },
  { id: '3m', label: '3 months' },
  { id: '1y', label: '1 year' }
]

const sportOptions = computed(() =>
  ['tennis', 'badminton', 'table-tennis', 'pickleball', 'squash'].map((id) => ({ value: id, label: getSport(id)?.name ?? id }))
)

const strokeOptions = computed(() => {
  const sport = getSport(sportId.value)
  return [{ value: 'all', label: 'All strokes' }, ...(sport?.strokes.map((stroke) => ({ value: stroke.id, label: stroke.name })) ?? [])]
})

const overview = computed(() => buildProgressOverview(range.value, sportId.value))
const labels = computed(() => overview.value.series[0]?.points.map((point) => point.label) ?? [])
const overallSeries = computed(() => [
  {
    label: 'Overall',
    data: overview.value.series[0]?.points.map((point) => point.score) ?? [],
    color: '#D4FF54'
  },
  {
    label: 'Consistency',
    data: overview.value.series[2]?.points.map((point) => point.score) ?? [],
    color: '#B79CFF',
    fill: false
  }
])
const sessionData = computed(() => overview.value.series[0]?.points.map((point) => point.sessions) ?? [])
const latest = computed(() => overview.value.series[0]?.points.at(-1)?.score ?? 0)
const start = computed(() => overview.value.series[0]?.points[0]?.score ?? 0)
const change = computed(() => latest.value - start.value)

const history = computed(() =>
  store.recent.filter((item) => item.sport === sportId.value && (strokeFilter.value === 'all' || item.strokeId === strokeFilter.value))
)

const insufficient = computed(() => history.value.length < 2)
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Analytics"
      title="Your progress"
      description="Compare sessions, consistency and joint behaviour over time. All series are demonstration fixtures in this build."
    >
      <template #actions>
        <DemoBadge />
        <AppButton size="sm" variant="secondary" to="/analyze" icon="scan">New analysis</AppButton>
      </template>
    </PageHeader>

    <!-- Filters -->
    <div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div class="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        <AppSelect v-model="sportId" :options="sportOptions" size="sm" aria-label="Filter by sport" class="sm:w-40" />
        <AppSelect v-model="strokeFilter" :options="strokeOptions" size="sm" aria-label="Filter by stroke" class="sm:w-40" />
      </div>
      <div class="no-scrollbar flex gap-1 rounded-full border border-line bg-surface-2 p-1">
        <button
          v-for="option in ranges"
          :key="option.id"
          type="button"
          class="flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition"
          :class="range === option.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
          @click="range = option.id"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <AppEmptyState
      v-if="insufficient"
      icon="trending"
      title="Not enough history yet"
      description="Analyze at least two clips for this sport and stroke to unlock comparisons and trends."
    >
      <AppButton to="/analyze" icon="scan">Analyze a clip</AppButton>
    </AppEmptyState>

    <div v-else class="space-y-4">
      <!-- Summary strip -->
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Current score" :value="latest" icon="gauge" :delta="change" hint="vs period start" />
        <StatCard label="Sessions" :value="overview.totalSessions" icon="scan" hint="In selected period" />
        <StatCard label="Goal completion" :value="overview.completionRate" suffix="%" icon="target" hint="Weekly goals met" />
        <StatCard label="Consistency" :value="demoConsistency.inRange" suffix="%" icon="activity" hint="Contacts in range" />
      </div>

      <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div class="min-w-0 space-y-4">
          <AppCard>
            <SectionHeader title="Performance history" :subtitle="`${getSport(sportId)?.name} · overall vs consistency`">
              <template #actions>
                <DemoBadge />
              </template>
            </SectionHeader>
            <LineChart :labels="labels" :series="overallSeries" :height="220" :y-min="40" :y-max="100" />
            <div class="mt-3 flex flex-wrap gap-3 border-t border-line pt-3 text-[11px] text-muted">
              <span class="inline-flex items-center gap-1.5"><span class="h-1.5 w-3 rounded-full bg-lime" /> Overall</span>
              <span class="inline-flex items-center gap-1.5"><span class="h-1.5 w-3 rounded-full bg-[#B79CFF]" /> Consistency</span>
              <span class="ml-auto text-subtle">{{ overview.totalSessions }} sessions in {{ range }}</span>
            </div>
          </AppCard>

          <div class="grid gap-4 sm:grid-cols-2">
            <AppCard>
              <SectionHeader title="Sessions per period" subtitle="Volume of analyses" />
              <BarChart :labels="labels" :data="sessionData" :height="170" color="#7CE7FF" />
            </AppCard>

            <AppCard>
              <SectionHeader title="Contact consistency" subtitle="Distribution of contacts" />
              <div class="space-y-3">
                <MeterBar label="In range" :value="demoConsistency.inRange" suffix="%" tone="lime" />
                <MeterBar label="Slightly tight" :value="demoConsistency.tight" suffix="%" tone="info" />
                <MeterBar label="Wide" :value="demoConsistency.wide" suffix="%" tone="warning" />
              </div>
              <p class="mt-3 text-[10px] leading-relaxed text-subtle">
                Consistency is the share of contacts inside the recommended window for this stroke.
              </p>
            </AppCard>
          </div>

          <AppCard>
            <SectionHeader title="Metric trends" subtitle="Latest session vs previous" />
            <div class="overflow-hidden rounded-xl border border-line">
              <table class="w-full text-left">
                <thead class="bg-surface-2 text-[10px] uppercase tracking-[0.1em] text-subtle">
                  <tr>
                    <th class="px-3 py-2 font-medium">Metric</th>
                    <th class="px-3 py-2 font-medium">Current</th>
                    <th class="hidden px-3 py-2 font-medium sm:table-cell">Previous</th>
                    <th class="px-3 py-2 text-right font-medium">Change</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-line text-[12px]">
                  <tr v-for="row in demoStrokeMetrics" :key="row.id">
                    <td class="px-3 py-2.5 text-ink">{{ row.label }}</td>
                    <td class="px-3 py-2.5 font-medium text-ink">{{ row.current }}</td>
                    <td class="hidden px-3 py-2.5 text-subtle sm:table-cell">{{ row.previous }}</td>
                    <td class="px-3 py-2.5 text-right">
                      <span
                        class="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                        :class="row.delta > 0 ? 'bg-positive/10 text-positive' : row.delta < 0 ? 'bg-negative/10 text-negative' : 'bg-surface-3 text-subtle'"
                      >
                        <AppIcon :name="row.trend === 'up' ? 'arrow-up' : row.trend === 'down' ? 'arrow-down' : 'minus'" :size="10" />
                        {{ row.delta === 0 ? 'flat' : `${Math.abs(row.delta)}%` }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </AppCard>

          <AppCard>
            <SectionHeader title="Session comparison" subtitle="Choose reports to compare" />
            <ul class="divide-y divide-line">
              <li v-for="item in history.slice(0, 4)" :key="item.id" class="flex items-center gap-3 py-2.5">
                <span class="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
                  <SportGlyph :sport="getSport(item.sport)?.icon ?? 'tennis'" :size="15" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-[12px] font-medium text-ink">{{ item.strokeName }}</p>
                  <p class="text-[10px] text-subtle">{{ formatDate(item.createdAt) }} · demo</p>
                </div>
                <span class="font-display text-[13px] font-semibold text-ink">{{ item.overallScore ?? '—' }}</span>
                <NuxtLink :to="`/analysis/${item.id}`" class="text-[11px] font-medium text-lime-text hover:underline">Open</NuxtLink>
              </li>
            </ul>
          </AppCard>
        </div>

        <aside class="space-y-4">
          <AppCard>
            <SectionHeader title="Personal bests" subtitle="All sports" />
            <ul class="space-y-2.5">
              <li v-for="best in overview.personalBests" :key="best.id" class="rounded-xl border border-line bg-surface-2 p-2.5">
                <p class="text-[10px] uppercase tracking-[0.08em] text-subtle">{{ best.label }}</p>
                <p class="mt-0.5 font-display text-[15px] font-semibold text-ink">{{ best.value }}</p>
                <p class="text-[10px] text-subtle">{{ formatDate(best.achievedAt) }}</p>
              </li>
            </ul>
          </AppCard>

          <AppCard>
            <SectionHeader title="Joint angle trends" subtitle="Key joints across sessions" />
            <div class="space-y-3">
              <MeterBar label="Shoulder (contact)" :value="118" :max="180" suffix="°" tone="lime" hint="Target 70–130°" />
              <MeterBar label="Elbow extension" :value="162" :max="180" suffix="°" tone="lime" hint="Target 150–175°" />
              <MeterBar label="Hip rotation" :value="41" :max="90" suffix="°" tone="info" hint="Target 25–55°" />
              <MeterBar label="Knee flex (load)" :value="128" :max="180" suffix="°" tone="lime" hint="Target 105–150°" />
            </div>
          </AppCard>

          <AppCard>
            <SectionHeader title="Weekly rhythm" subtitle="Analyses per weekday" />
            <Sparkline :values="[2, 4, 1, 3, 5, 2, 4]" :width="220" :height="60" class="w-full" color="#7CE7FF" />
            <p class="mt-2 text-[10px] leading-relaxed text-subtle">
              Most sessions happen on Friday — moving one session earlier can balance the week.
            </p>
          </AppCard>
        </aside>
      </div>
    </div>
  </div>
</template>
