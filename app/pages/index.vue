<script setup lang="ts">
import { computed } from 'vue'
import { sportsConfig } from '~/config/sports'
import { plans, planAmountLabel, annualSavingPercent } from '~/config/plans'
import { demoReports } from '~/data/demo/analyses'

definePageMeta({ layout: 'default' })

useHead({
  title: 'AI motion analysis for racket sports',
  meta: [
    {
      name: 'description',
      content:
        'Rally Coach analyses your tennis, badminton, table tennis, pickleball and squash technique — stroke phases, joint angles, timing and progress across sessions.'
    }
  ]
})

const auth = useAuthStore()
const featuredReport = demoReports[0]
const annualSaving = annualSavingPercent(plans.find((plan) => plan.id === 'pro') ?? plans[1])

const features = [
  {
    icon: 'scan',
    title: 'Stroke-phase analysis',
    description: 'Ready position, preparation, backswing, contact, follow-through and recovery — segmented per sport.'
  },
  {
    icon: 'ruler',
    title: 'Joint angles & rotation',
    description: 'Sport-specific joint ranges with confidence indicators, so you know which findings are reliable.'
  },
  {
    icon: 'trending',
    title: 'Progress you can measure',
    description: 'Compare sessions with the same capture setup and track consistency, timing and range of motion.'
  },
  {
    icon: 'sparkles',
    title: 'Coaching that references your data',
    description: 'Prioritised strengths, weaknesses and drills grounded in your latest report — not generic tips.'
  },
  {
    icon: 'trophy',
    title: 'Verified rankings',
    description: 'Optional leaderboards built from verified analyses, with clear separation from unverified profiles.'
  },
  {
    icon: 'wifi',
    title: 'Installable & fast',
    description: 'A mobile-first PWA with offline shell caching, designed for mid-range smartphones.'
  }
]

const workflow = [
  { step: '01', title: 'Choose sport & stroke', detail: 'Five sports, each with its own stroke library and phase model.' },
  { step: '02', title: 'Follow the camera guide', detail: 'Angle, distance, lighting and frame-rate guidance for a measurable clip.' },
  { step: '03', title: 'Review the clip', detail: 'Playback, slow motion and capture pre-flight checks before submitting.' },
  { step: '04', title: 'Read the report', detail: 'Overall score, metrics, joint angles, phase timeline and coaching findings.' },
  { step: '05', title: 'Train the fix', detail: 'Drills and weekly targets derived from what the report flags.' },
  { step: '06', title: 'Re-test and compare', detail: 'Repeat the same capture and see whether the change landed.' }
]

const previewMetrics = computed(() => featuredReport.metrics.slice(0, 4))
const annualLabel = computed(() => `${annualSaving}% off annual`)
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="relative overflow-hidden border-b border-line">
      <div class="absolute inset-0 bg-grid-fade bg-grid opacity-[0.35]" aria-hidden="true" />
      <div class="absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-lime/10 blur-[120px]" aria-hidden="true" />
      <div class="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-bg to-transparent" aria-hidden="true" />

      <div class="relative mx-auto grid w-full max-w-6xl gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-6 lg:pb-20 lg:pt-16">
        <div>
          <div v-reveal class="mb-5 flex flex-wrap items-center gap-2">
            <AppBadge variant="lime" icon="sparkles" uppercase>AI motion analysis</AppBadge>
            <AppBadge variant="warning">Phase 01 preview</AppBadge>
          </div>

          <h1 v-reveal="{ delay: 60 }" class="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.04em] text-ink sm:text-6xl lg:text-[4.2rem]">
            Analyze. Improve.<br />
            <span class="text-lime-text">Excel.</span>
          </h1>

          <p v-reveal="{ delay: 140 }" class="mt-5 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
            Frame-by-frame motion analysis for racket sports. See your stroke phases, joint angles and timing — then
            train the exact fix your report recommends.
          </p>

          <div v-reveal="{ delay: 200 }" class="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <AppButton size="lg" :to="auth.isAuthenticated ? '/analyze' : '/auth/signup'" icon="scan">
              Start analysis
            </AppButton>
            <AppButton size="lg" variant="secondary" to="/pricing" icon-right="arrow-right">See plans</AppButton>
          </div>

          <div v-reveal="{ delay: 260 }" class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-subtle">
            <span class="inline-flex items-center gap-1.5"><AppIcon name="check-circle" :size="14" class="text-lime-text" /> No credit card for Free</span>
            <span class="inline-flex items-center gap-1.5"><AppIcon name="check-circle" :size="14" class="text-lime-text" /> Email &amp; password only</span>
            <span class="inline-flex items-center gap-1.5"><AppIcon name="check-circle" :size="14" class="text-lime-text" /> Mobile-first PWA</span>
          </div>

          <div v-reveal="{ delay: 320 }" class="mt-9 flex flex-wrap items-center gap-2">
            <div v-for="sport in sportsConfig" :key="sport.id" class="flex items-center gap-1.5 rounded-full border border-line bg-surface/80 px-2.5 py-1.5 text-[11px] text-muted">
              <SportGlyph :sport="sport.icon" :size="14" />
              {{ sport.name }}
            </div>
          </div>
        </div>

        <div class="relative">
          <div class="relative mx-auto aspect-square w-full max-w-[520px]">
            <div class="absolute inset-6 rounded-full border border-line/60" aria-hidden="true" />
            <div class="absolute inset-16 rounded-full border border-dashed border-lime/15 animate-spin-slow" aria-hidden="true" />
            <ClientOnly>
              <LazyHeroScene />
              <template #fallback>
                <div class="flex h-full items-center justify-center">
                  <div class="h-48 w-48 rounded-full border border-lime/25 bg-lime-soft animate-pulse" />
                </div>
              </template>
            </ClientOnly>

            <!-- Floating report chip -->
            <div class="absolute -bottom-2 left-0 w-[190px] rounded-2xl border border-line bg-surface/95 p-3 shadow-lift backdrop-blur sm:left-2">
              <div class="flex items-center justify-between">
                <span class="text-[10px] uppercase tracking-[0.14em] text-subtle">Forehand</span>
                <DemoBadge label="Demo" compact />
              </div>
              <div class="mt-2 flex items-end justify-between">
                <div>
                  <p class="font-display text-2xl font-semibold text-ink">{{ featuredReport.overallScore }}<span class="text-sm text-subtle">/100</span></p>
                  <p class="text-[11px] text-positive">+{{ featuredReport.scoreDelta }} vs last session</p>
                </div>
                <div class="flex h-8 items-end gap-1">
                  <span v-for="(phase, index) in featuredReport.phases" :key="phase.key" class="w-1.5 rounded-full bg-lime/70" :style="{ height: `${Math.max(20, phase.score * 0.32)}%`, opacity: 0.35 + index * 0.1 }" />
                </div>
              </div>
            </div>

            <div class="absolute -right-1 top-6 hidden w-[168px] rounded-2xl border border-line bg-surface/95 p-3 shadow-lift backdrop-blur sm:block">
              <div class="flex items-center gap-1.5">
                <span class="grid h-6 w-6 place-items-center rounded-full bg-lime-soft text-lime-text"><AppIcon name="sparkles" :size="12" /></span>
                <span class="text-[10px] uppercase tracking-[0.14em] text-subtle">Coach insight</span>
              </div>
              <p class="mt-2 text-[11px] leading-relaxed text-muted">Earlier racket drop would widen your acceleration window.</p>
              <DemoBadge class="mt-2" label="Preview copy" compact />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- STATS -->
    <section class="border-b border-line bg-navy/60">
      <div class="mx-auto grid w-full max-w-6xl grid-cols-2 divide-line px-4 py-8 sm:grid-cols-4 sm:divide-x sm:px-6">
        <div v-for="stat in [
          { value: '5', label: 'Racket sports' },
          { value: '6', label: 'Stroke phases' },
          { value: '60fps+', label: 'Capture guidance' },
          { value: 'PWA', label: 'Installable app' }
        ]" :key="stat.label" class="px-1 py-3 text-center sm:py-0">
          <p class="font-display text-2xl font-semibold text-ink sm:text-3xl">{{ stat.value }}</p>
          <p class="mt-1 text-[11px] uppercase tracking-[0.14em] text-subtle">{{ stat.label }}</p>
        </div>
      </div>
    </section>

    <!-- FEATURES -->
    <section id="features" class="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
      <div v-reveal class="max-w-2xl">
        <p class="rc-label">Built like a performance product</p>
        <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Everything you need to see the change.</h2>
        <p class="mt-3 text-[15px] leading-relaxed text-muted">
          Not another generic dashboard. Rally Coach is structured around how racket strokes actually work — captured,
          segmented, measured and turned into a training action.
        </p>
      </div>

      <div class="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="(feature, index) in features" :key="feature.title" v-reveal="{ delay: index * 50 }">
          <AppCard tilt class="h-full p-5">
            <span class="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-2 text-lime-text">
              <AppIcon :name="feature.icon" :size="18" />
            </span>
            <h3 class="mt-4 text-[15px] font-semibold text-ink">{{ feature.title }}</h3>
            <p class="mt-1.5 text-[13px] leading-relaxed text-muted">{{ feature.description }}</p>
          </AppCard>
        </div>
      </div>
    </section>

    <!-- SPORTS -->
    <section id="sports" class="scroll-mt-20 border-y border-line bg-navy/40">
      <div class="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div v-reveal class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div class="max-w-xl">
            <p class="rc-label">Sport-specific blueprint</p>
            <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">One engine. Five disciplines.</h2>
            <p class="mt-3 text-sm leading-relaxed text-muted">
              Strokes, phases, joints, metrics and capture guidance are configured per sport — so a squash lunge is
              never judged with tennis benchmarks.
            </p>
          </div>
          <AppButton variant="secondary" to="/sports" icon-right="arrow-right" class="hidden sm:inline-flex">Compare sports</AppButton>
        </div>

        <div class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AppCard v-for="(sport, index) in sportsConfig" :key="sport.id" v-reveal="{ delay: index * 60 }" tilt class="group">
            <div class="flex items-center justify-between">
              <span class="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-2 text-lime-text transition group-hover:border-lime/30">
                <SportGlyph :sport="sport.icon" :size="20" />
              </span>
              <span class="text-[10px] uppercase tracking-[0.14em] text-subtle">{{ sport.capture.fps }} fps</span>
            </div>
            <h3 class="mt-3.5 text-[15px] font-semibold text-ink">{{ sport.name }}</h3>
            <p class="mt-1 text-[12px] leading-relaxed text-muted">{{ sport.tagline }}</p>
            <div class="mt-3 flex items-center gap-2 text-[11px] text-subtle">
              <span>{{ sport.strokes.length }} strokes</span>
              <span aria-hidden="true">·</span>
              <span>{{ sport.metrics.length }} metrics</span>
            </div>
          </AppCard>
        </div>
      </div>
    </section>

    <!-- WORKFLOW -->
    <section class="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div v-reveal class="max-w-xl">
        <p class="rc-label">How it works</p>
        <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">From clip to correction in six steps.</h2>
      </div>
      <ol class="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="(item, index) in workflow" :key="item.step" v-reveal="{ delay: index * 50 }" class="rc-card p-5">
          <div class="flex items-baseline gap-3">
            <span class="font-display text-xl font-semibold text-lime-text/80">{{ item.step }}</span>
            <h3 class="text-sm font-semibold text-ink">{{ item.title }}</h3>
          </div>
          <p class="mt-2 text-[13px] leading-relaxed text-muted">{{ item.detail }}</p>
        </li>
      </ol>
    </section>

    <!-- REPORT PREVIEW -->
    <section class="border-y border-line bg-navy/40">
      <div class="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div v-reveal>
          <p class="rc-label">The report</p>
          <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Detail you can act on — with confidence shown.</h2>
          <p class="mt-3 text-[15px] leading-relaxed text-muted">
            Every report separates what is measured from what is estimated. Confidence indicators accompany metrics,
            and demonstration values are always labelled as such.
          </p>
          <ul class="mt-6 space-y-3">
            <li v-for="item in ['Video timeline with phase markers and flagged frames', 'Joint-angle table with normal ranges', 'Strengths, weaknesses and prioritised drills']" :key="item" class="flex items-start gap-2.5 text-[13px] text-muted">
              <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-lime/30 bg-lime-soft text-lime-text">
                <AppIcon name="check" :size="11" :stroke-width="3" />
              </span>
              {{ item }}
            </li>
          </ul>
          <AppButton class="mt-7" variant="secondary" to="/analysis/an-tennis-forehand-01" icon-right="arrow-right">
            Open a demonstration report
          </AppButton>
        </div>

        <div v-reveal="{ delay: 80 }" class="relative">
          <AppCard padded class="overflow-hidden">
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <SportBadge :sport-id="featuredReport.sport" />
                  <DemoBadge label="Demonstration data" />
                </div>
                <h3 class="mt-2 text-lg font-semibold text-ink">{{ featuredReport.strokeName }} analysis</h3>
                <p class="text-xs text-subtle">{{ featuredReport.phases.length }} phases · {{ featuredReport.metrics.length }} metrics</p>
              </div>
              <ProgressRing :value="featuredReport.overallScore" :size="78" :stroke="7" label="Score" :delta="featuredReport.scoreDelta" />
            </div>

            <div class="mt-5 space-y-3">
              <MeterBar
                v-for="metric in previewMetrics"
                :key="metric.id"
                :label="metric.label"
                :value="metric.score"
                suffix=" /100"
                :tone="metric.score > 80 ? 'lime' : metric.score > 65 ? 'info' : 'warning'"
              />
            </div>

            <div class="mt-5 grid grid-cols-6 gap-1">
              <div
                v-for="phase in featuredReport.phases"
                :key="phase.key"
                class="rounded-md px-1 py-2 text-center"
                :class="phase.score > 80 ? 'bg-lime/15' : phase.score > 65 ? 'bg-info/10' : 'bg-warning/10'"
              >
                <p class="text-[9px] uppercase tracking-wider text-subtle">{{ phase.label.split(' ')[0] }}</p>
                <p class="mt-0.5 text-[11px] font-semibold text-ink">{{ phase.score }}</p>
              </div>
            </div>
          </AppCard>
          <div class="absolute -bottom-4 -right-2 hidden rounded-xl border border-line bg-surface px-3 py-2 text-[11px] text-muted shadow-lift sm:block">
            <span class="inline-flex items-center gap-1.5"><AppIcon name="activity" :size="13" class="text-lime-text" /> Confidence shown per metric</span>
          </div>
        </div>
      </div>
    </section>

    <!-- PRICING TEASER -->
    <section class="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div v-reveal class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div class="max-w-xl">
          <p class="rc-label">Pricing</p>
          <h2 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Start free. Scale with your season.</h2>
          <p class="mt-3 text-sm leading-relaxed text-muted">Plans are configured centrally — prices and credit limits are never hardcoded in screens.</p>
        </div>
        <AppBadge variant="lime" icon="zap">{{ annualLabel }}</AppBadge>
      </div>

      <div class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="(plan, index) in plans" :key="plan.id" v-reveal="{ delay: index * 60 }">
          <AppCard class="relative flex h-full flex-col" :class="plan.recommended ? 'border-lime/40' : ''">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-semibold text-ink">{{ plan.name }}</h3>
              <AppBadge v-if="plan.recommended" variant="lime">{{ plan.badge }}</AppBadge>
            </div>
            <p class="mt-3 font-display text-2xl font-semibold text-ink">{{ planAmountLabel(plan, 'monthly') }}</p>
            <p class="mt-1 text-[12px] leading-relaxed text-muted">{{ plan.tagline }}</p>
            <ul class="mt-4 flex-1 space-y-2">
              <li v-for="feature in plan.features.slice(0, 4)" :key="feature.label" class="flex items-start gap-2 text-[12px] text-muted">
                <AppIcon :name="feature.value ? 'check' : 'x'" :size="13" :class="feature.value ? 'mt-0.5 text-lime-text' : 'mt-0.5 text-subtle'" />
                <span :class="!feature.value ? 'text-subtle line-through decoration-subtle/40' : ''">{{ feature.label }}</span>
              </li>
            </ul>
            <AppButton
              class="mt-5"
              block
              size="sm"
              :variant="plan.recommended ? 'primary' : 'secondary'"
              :to="`/pricing?plan=${plan.id}`"
            >
              {{ plan.ctaLabel }}
            </AppButton>
          </AppCard>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="border-t border-line">
      <div class="relative mx-auto w-full max-w-6xl overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
        <div class="absolute inset-x-10 bottom-0 h-56 rounded-full bg-lime/10 blur-[100px]" aria-hidden="true" />
        <div v-reveal class="relative mx-auto max-w-2xl text-center">
          <h2 class="font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">Train with evidence, not guesswork.</h2>
          <p class="mt-4 text-[15px] leading-relaxed text-muted">
            Create a free account and explore the full analysis workflow. Phase 01 runs on clearly-labelled demonstration
            data while the analysis engine is being connected.
          </p>
          <div class="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <AppButton size="lg" :to="auth.isAuthenticated ? '/dashboard' : '/auth/signup'" icon-right="arrow-right">
              {{ auth.isAuthenticated ? 'Open dashboard' : 'Create free account' }}
            </AppButton>
            <AppButton size="lg" variant="outline" to="/auth/login">Sign in</AppButton>
          </div>
          <p class="mt-5 text-[11px] text-subtle">No payment provider connected in this preview. Upgrades only change local demo state.</p>
        </div>
      </div>
    </section>
  </div>
</template>
