<script setup lang="ts">
import { computed } from 'vue'
import { buildProgressOverview } from '~/data/demo/progress'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Dashboard' })

const user = useUserStore()
const subscription = useSubscriptionStore()
const notifications = useNotificationStore()
const analysisStore = useAnalysisStore()

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})

const sparkValues = computed(() => {
  const overview = buildProgressOverview('7d', user.profile.primarySport ?? 'tennis')
  return overview.series[0]?.points.map((point) => point.score) ?? []
})

const unread = computed(() => notifications.unreadCount)
const latestReport = computed(() => analysisStore.recent[0] ?? null)
</script>

<template>
  <div class="space-y-4 sm:space-y-5">
    <!-- Mobile greeting -->
    <div class="flex items-start justify-between gap-3 lg:hidden">
      <div>
        <p class="rc-label">{{ user.primarySport?.name ?? 'Racket sports' }} workspace</p>
        <h1 class="mt-1 text-xl font-semibold tracking-tight text-ink">
          {{ greeting }}, {{ user.displayName }}
        </h1>
        <p class="mt-1 text-[12px] text-muted">Keep pushing your limits.</p>
      </div>
      <div class="flex flex-col items-end gap-1.5">
        <AppBadge variant="lime" icon="zap" uppercase>{{ subscription.plan.name }}</AppBadge>
        <span v-if="unread" class="text-[10px] text-subtle">{{ unread }} unread</span>
      </div>
    </div>

    <!-- Demo notice -->
    <div class="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2 text-[11px] leading-relaxed text-warning">
      <AppIcon name="info" :size="14" class="mt-0.5 shrink-0" />
      <p>
        <span class="font-semibold">Phase 01 preview.</span> Every score, trend and coaching insight below is
        demonstration data. No analysis engine, payment provider or AI coach is connected yet.
      </p>
    </div>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <!-- MAIN COLUMN -->
      <div class="min-w-0 space-y-4 sm:space-y-5">
        <!-- Performance overview -->
        <section aria-labelledby="performance-heading">
          <div class="mb-2.5 flex items-center justify-between">
            <h2 id="performance-heading" class="text-[15px] font-semibold text-ink">Performance overview</h2>
            <DemoBadge />
          </div>

          <div class="grid gap-3 sm:grid-cols-[1.15fr_1fr]">
            <AppCard class="relative overflow-hidden">
              <div class="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-lime/10 blur-2xl" aria-hidden="true" />
              <div class="relative flex items-center gap-4">
                <ProgressRing :value="user.stats.performanceScore" :size="112" :stroke="8" label="Score" :delta="user.stats.performanceDelta" />
                <div class="min-w-0">
                  <p class="text-[11px] uppercase tracking-[0.12em] text-subtle">Performance score</p>
                  <p class="mt-1 text-[13px] leading-relaxed text-muted">
                    Up {{ user.stats.performanceDelta }} points across your last 4 demo sessions.
                  </p>
                  <div class="mt-2 flex items-center gap-2">
                    <Sparkline :values="sparkValues" :width="96" :height="26" />
                    <span class="text-[10px] text-subtle">7 days</span>
                  </div>
                </div>
              </div>
            </AppCard>

            <div class="grid grid-cols-2 gap-3">
              <StatCard label="Total analyses" :value="user.stats.totalAnalyses" icon="scan" hint="Since joining" to="/video" />
              <StatCard label="Training streak" :value="user.stats.trainingStreak" suffix="days" icon="flame" hint="Personal best: 11" to="/training" />
              <StatCard label="Analyses this week" :value="3" icon="calendar" hint="Target 4" to="/progress" />
              <StatCard
                label="Credits left"
                :value="subscription.credits.remaining"
                icon="zap"
                :hint="`of ${subscription.credits.total}`"
                to="/subscription"
              />
            </div>
          </div>
        </section>

        <!-- Chart -->
        <PerformanceChart />

        <!-- Recent -->
        <RecentAnalyses />

        <!-- Mobile quick actions -->
        <section class="lg:hidden">
          <SectionHeader title="Quick actions" subtitle="Jump straight into a task" />
          <QuickActions />
        </section>

        <!-- Latest report CTA -->
        <AppCard v-if="latestReport" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-3">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-lime/30 bg-lime-soft text-lime-text">
              <AppIcon name="file" :size="18" />
            </span>
            <div class="min-w-0">
              <p class="truncate text-[13px] font-medium text-ink">Continue where you left off</p>
              <p class="truncate text-[11px] text-subtle">
                {{ latestReport.strokeName }} report · {{ latestReport.overallScore ?? '—' }}/100
              </p>
            </div>
          </div>
          <AppButton size="sm" variant="secondary" :to="`/analysis/${latestReport.id}`" icon-right="arrow-right">
            Open report
          </AppButton>
        </AppCard>
      </div>

      <!-- SIDE COLUMN -->
      <aside class="min-w-0 space-y-4 sm:space-y-5">
        <div class="hidden rc-card p-4 lg:block">
          <SectionHeader title="Quick actions" subtitle="Common tasks" />
          <QuickActions />
        </div>

        <SubscriptionSummary />
        <CoachPreview />
        <TrainingSummary />

        <div class="rc-card p-4">
          <SectionHeader title="Weekly goal" subtitle="4 sessions · demo" action-to="/progress" action-label="Details" />
          <div class="flex items-center gap-3">
            <ProgressRing :value="75" :size="72" :stroke="6" :show-value="true" label="Goal" tone="info" />
            <div class="min-w-0 flex-1">
              <p class="text-[13px] font-medium text-ink">3 of 4 sessions</p>
              <p class="mt-0.5 text-[11px] leading-relaxed text-subtle">One more session keeps the streak alive.</p>
              <NuxtLink to="/analyze" class="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-lime-text hover:underline">
                Record now
                <AppIcon name="arrow-right" :size="12" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
