<script setup lang="ts">
const route = useRoute()
const isOnboarding = computed(() => route.path.startsWith('/onboarding'))
</script>

<template>
  <div class="relative flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
    <!-- Form panel -->
    <div class="relative z-10 flex min-h-dvh flex-col px-5 pb-10 pt-6 sm:px-8 lg:px-14">
      <div class="flex items-center justify-between">
        <BrandLogo size="md" />
        <div class="flex items-center gap-2">
          <ThemeToggle compact />
          <NuxtLink
            to="/"
            class="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted transition hover:text-ink sm:inline-flex"
          >
            <AppIcon name="arrow-left" :size="13" />
            Home
          </NuxtLink>
        </div>
      </div>

      <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        <slot />
      </div>

      <div class="mx-auto w-full max-w-md">
        <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-subtle">
          <NuxtLink to="/legal/terms" class="transition hover:text-muted">Terms</NuxtLink>
          <span aria-hidden="true">·</span>
          <NuxtLink to="/legal/privacy" class="transition hover:text-muted">Privacy</NuxtLink>
          <span aria-hidden="true">·</span>
          <NuxtLink to="/help" class="transition hover:text-muted">Support</NuxtLink>
          <span class="ml-auto inline-flex items-center gap-1">
            <AppIcon name="shield" :size="12" />
            Email &amp; password only
          </span>
        </p>
      </div>
    </div>

    <!-- Visual panel -->
    <aside class="relative hidden overflow-hidden border-l border-line bg-navy lg:block">
      <div class="absolute inset-0 bg-grid-fade bg-grid opacity-40" aria-hidden="true" />
      <div class="absolute inset-0 bg-lime-glow opacity-60" aria-hidden="true" />
      <div class="relative flex h-full flex-col justify-between p-10 xl:p-14">
        <div class="flex justify-end">
          <AppBadge variant="lime" icon="sparkles" uppercase>Phase 01 preview</AppBadge>
        </div>

        <div class="relative h-[52%] w-full">
          <ClientOnly>
            <LazyHeroScene />
            <template #fallback>
              <div class="flex h-full items-center justify-center">
                <div class="h-40 w-40 rounded-full border border-lime/25 bg-lime-soft animate-pulse" />
              </div>
            </template>
          </ClientOnly>
        </div>

        <div>
          <h2 class="max-w-sm text-2xl font-semibold leading-tight tracking-tight text-ink xl:text-3xl">
            {{ isOnboarding ? 'Your baseline starts here.' : 'Analyze. Improve. Excel.' }}
          </h2>
          <p class="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Frame-by-frame motion analysis for tennis, badminton, table tennis, pickleball and squash — with coaching
            feedback tied to your own reports.
          </p>
          <ul class="mt-6 space-y-3">
            <li v-for="item in ['Stroke-phase breakdown', 'Joint-angle and rotation metrics', 'Progress tracking across sessions']" :key="item" class="flex items-center gap-2.5 text-[13px] text-muted">
              <span class="grid h-5 w-5 place-items-center rounded-full border border-lime/30 bg-lime-soft text-lime-text">
                <AppIcon name="check" :size="11" :stroke-width="3" />
              </span>
              {{ item }}
            </li>
          </ul>
        </div>
      </div>
    </aside>
  </div>
</template>
