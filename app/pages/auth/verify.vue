<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

definePageMeta({ layout: 'auth' })
useHead({ title: 'Verify email' })

const route = useRoute()
const auth = useAuthStore()
const toast = useToast()
const mode = computed(() => (route.query.mode === 'reset' ? 'reset' : 'verify'))
const email = computed(() => auth.pendingEmail || (route.query.email as string) || auth.userEmail || 'your inbox')
const cooldown = ref(0)
let interval: ReturnType<typeof setInterval> | null = null

function resend() {
  if (cooldown.value > 0) return
  cooldown.value = 30
  toast.info(
    mode.value === 'reset' ? 'Reset link resent (preview)' : 'Verification email resent (preview)',
    'Email delivery is not connected in this build — the message was not actually sent.'
  )
  interval = setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0 && interval) clearInterval(interval)
  }, 1000)
}

onBeforeUnmount(() => {
  if (interval) clearInterval(interval)
})

const target = computed(() => (auth.isAuthenticated ? '/onboarding' : '/auth/login'))
</script>

<template>
  <div class="text-center">
    <div class="relative mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl border border-lime/30 bg-lime-soft text-lime-text">
      <span class="absolute inset-0 rounded-2xl border border-lime/20 animate-pulse-ring" aria-hidden="true" />
      <AppIcon :name="mode === 'reset' ? 'key' : 'mail-check'" :size="26" />
    </div>

    <p class="rc-label mb-2">{{ mode === 'reset' ? 'Password reset' : 'Verify your email' }}</p>
    <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
      {{ mode === 'reset' ? 'Check your inbox for the reset link' : 'One click to activate your account' }}
    </h1>
    <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
      {{ mode === 'reset' ? 'We prepared a password reset link for' : 'We prepared a verification link for' }}
      <span class="font-medium text-ink">{{ email }}</span>.
    </p>

    <div class="mt-5 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-left text-[11px] leading-relaxed text-warning">
      <p class="font-medium">Email delivery is not connected in this preview.</p>
      <p class="mt-0.5 opacity-90">No message was sent. Use the button below to continue through the interface.</p>
    </div>

    <div class="mt-6 space-y-2.5">
      <AppButton block size="lg" :to="target" icon-right="arrow-right">
        {{ auth.isAuthenticated ? 'Continue setup' : 'Continue to sign in' }}
      </AppButton>
      <AppButton block variant="secondary" :disabled="cooldown > 0" icon="refresh" @click="resend">
        {{ cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email' }}
      </AppButton>
    </div>

    <p class="mt-6 text-xs text-subtle">
      Wrong address?
      <NuxtLink to="/auth/signup" class="font-medium text-lime-text hover:underline">Start over</NuxtLink>
    </p>
  </div>
</template>
