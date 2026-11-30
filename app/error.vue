<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const message = computed(() => {
  if (props.error.statusCode === 404) return 'We could not find that page. It may have moved, or the link is out of date.'
  if (props.error.statusCode === 403) return 'You do not have access to this area. Sign in with the right account and try again.'
  return props.error.message || 'Something went wrong while loading Rally Coach.'
})

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-dvh flex-col items-center justify-center bg-bg px-5 py-16 text-center">
    <BrandLogo size="lg" />
    <p class="mt-10 font-display text-6xl font-semibold tracking-tight text-lime-text">{{ error.statusCode }}</p>
    <h1 class="mt-3 text-xl font-semibold text-ink">
      {{ error.statusCode === 404 ? 'Page not found' : 'Something went wrong' }}
    </h1>
    <p class="mt-2 max-w-sm text-sm leading-relaxed text-muted">{{ message }}</p>
    <div class="mt-7 flex flex-wrap items-center justify-center gap-2">
      <AppButton icon="home" @click="goHome">Back to home</AppButton>
      <AppButton variant="secondary" to="/help" icon="life-buoy">Get support</AppButton>
    </div>
    <p class="mt-8 max-w-md text-xs text-subtle">
      Phase 01 frontend preview. If this keeps happening, please report it from the Help centre.
    </p>
  </div>
</template>
