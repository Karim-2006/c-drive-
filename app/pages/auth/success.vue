<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'All set' })

const route = useRoute()
const auth = useAuthStore()
const mode = computed(() => (route.query.mode === 'account' ? 'account' : 'password'))
const target = computed(() => (auth.isAuthenticated ? (auth.isOnboarded ? '/dashboard' : '/onboarding') : '/auth/login'))
</script>

<template>
  <div class="text-center">
    <div class="relative mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-lime text-[#0A0D0F]">
      <span class="absolute inset-0 rounded-full border border-lime/40 animate-pulse-ring" aria-hidden="true" />
      <AppIcon name="check" :size="30" :stroke-width="2.6" />
    </div>

    <p class="rc-label mb-2">Success</p>
    <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
      {{ mode === 'account' ? 'Your account is ready' : 'Password updated' }}
    </h1>
    <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
      {{
        mode === 'account'
          ? 'Next: choose your sport and playing style so your reports use the right blueprint.'
          : 'You can now sign in with your new password. Sessions on other devices stay signed in until they expire.'
      }}
    </p>

    <div class="mt-7 space-y-2.5">
      <AppButton block size="lg" :to="target" icon-right="arrow-right">
        {{ auth.isAuthenticated ? (auth.isOnboarded ? 'Open dashboard' : 'Continue setup') : 'Go to sign in' }}
      </AppButton>
      <AppButton block variant="ghost" to="/">Back to home</AppButton>
    </div>
  </div>
</template>
