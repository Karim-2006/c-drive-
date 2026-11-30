<script setup lang="ts">
import { sportsConfig } from '~/config/sports'

definePageMeta({ layout: 'default' })
useHead({
  title: 'Sports',
  meta: [{ name: 'description', content: 'Rally Coach supports tennis, badminton, table tennis, pickleball and squash with sport-specific strokes, phases and metrics.' }]
})

const auth = useAuthStore()
</script>

<template>
  <div class="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <NuxtLink to="/" class="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink">
      <AppIcon name="arrow-left" :size="14" />
      Back to home
    </NuxtLink>

    <div class="mt-5 max-w-2xl">
      <p class="rc-label">Sport blueprint</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">One engine. Five disciplines.</h1>
      <p class="mt-3 text-[15px] leading-relaxed text-muted">
        Every sport defines its own strokes, phase model, joint set, metrics and capture guidance. Adding a sixth sport is
        a configuration change, not a new dashboard.
      </p>
    </div>

    <div class="mt-8 space-y-4">
      <section v-for="sport in sportsConfig" :key="sport.id" class="rc-card overflow-hidden">
        <div class="grid gap-0 sm:grid-cols-[240px_minmax(0,1fr)]">
          <div class="relative overflow-hidden border-b border-line bg-surface-2 p-5 sm:border-b-0 sm:border-r">
            <div class="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl" :style="{ backgroundColor: sport.accent }" aria-hidden="true" />
            <span class="relative grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-lime-text">
              <SportGlyph :sport="sport.icon" :size="22" />
            </span>
            <h2 class="relative mt-3 text-lg font-semibold text-ink">{{ sport.name }}</h2>
            <p class="relative mt-0.5 text-[11px] text-subtle">{{ sport.tagline }}</p>
            <div class="relative mt-3 flex flex-wrap gap-1.5">
              <AppBadge variant="neutral" icon="timer">{{ sport.capture.fps }} fps</AppBadge>
              <AppBadge variant="neutral" icon="ruler">{{ sport.capture.distanceMetres[0] }}–{{ sport.capture.distanceMetres[1] }} m</AppBadge>
            </div>
          </div>

          <div class="p-5">
            <p class="text-[12px] leading-relaxed text-muted">{{ sport.description }}</p>

            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p class="text-[10px] uppercase tracking-[0.12em] text-subtle">Strokes</p>
                <ul class="mt-1.5 space-y-1">
                  <li v-for="stroke in sport.strokes" :key="stroke.id" class="flex items-center justify-between gap-2 text-[11px]">
                    <span class="text-ink">{{ stroke.name }}</span>
                    <span class="text-[9px] uppercase tracking-wider text-subtle">{{ stroke.recommendedAngle.replace('-', ' ') }}</span>
                  </li>
                </ul>
              </div>
              <div>
                <p class="text-[10px] uppercase tracking-[0.12em] text-subtle">Metrics</p>
                <ul class="mt-1.5 space-y-1">
                  <li v-for="metric in sport.metrics.slice(0, 6)" :key="metric.id" class="text-[11px] text-muted">
                    {{ metric.label }}
                    <span class="text-[9px] text-subtle">· {{ metric.unit }}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap gap-1.5">
              <span v-for="phase in sport.phases" :key="phase" class="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[9px] text-subtle">
                {{ phase }}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <div class="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-lime/25 bg-lime-soft p-5 sm:flex-row sm:items-center">
      <div>
        <p class="text-[15px] font-semibold text-ink">Ready to see your own stroke?</p>
        <p class="mt-1 text-[12px] text-muted">Set up an analysis, follow the camera guide and review a demonstration report.</p>
      </div>
      <AppButton :to="auth.isAuthenticated ? '/analyze' : '/auth/signup'" icon="scan">Start analysis</AppButton>
    </div>
  </div>
</template>
