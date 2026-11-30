<script setup lang="ts">
const store = useOnboardingStore()
const auth = useAuthStore()
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-bg">
    <header class="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-xl">
      <div class="safe-top">
        <div class="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <BrandLogo size="sm" to="/" />
          <div class="flex items-center gap-2">
            <span class="hidden text-[11px] font-medium tabular-nums text-subtle sm:inline">
              Step {{ store.stepIndex + 1 }} of {{ store.totalSteps }}
            </span>
            <ThemeToggle compact />
            <button
              type="button"
              class="rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-medium text-muted transition hover:text-ink"
              @click="auth.logout(); navigateTo('/')"
            >
              Save &amp; exit
            </button>
          </div>
        </div>
        <div class="h-1 w-full bg-surface-2" role="progressbar" :aria-valuenow="store.progress" aria-valuemin="0" aria-valuemax="100" aria-label="Onboarding progress">
          <div class="h-full bg-lime transition-[width] duration-500 ease-smooth" :style="{ width: `${store.progress}%` }" />
        </div>
      </div>
    </header>

    <main class="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-28 pt-7 sm:px-6 sm:pt-10">
      <slot />
    </main>

  </div>
</template>
