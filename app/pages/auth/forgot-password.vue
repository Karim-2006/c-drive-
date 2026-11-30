<script setup lang="ts">
import { ref } from 'vue'
import { isEmail } from '~/utils/validation'

definePageMeta({ layout: 'auth' })
useHead({ title: 'Forgot password' })

const { auth, requestReset } = useAuth()
const email = ref(auth.pendingEmail || '')
const error = ref<string | null>(null)
const submitting = ref(false)

async function onSubmit() {
  error.value = !isEmail(email.value) ? 'Enter the email address on your account.' : null
  if (error.value) return
  submitting.value = true
  const result = await requestReset(email.value.trim())
  submitting.value = false
  if (!result.ok) error.value = auth.error
}
</script>

<template>
  <div>
    <NuxtLink to="/auth/login" class="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink">
      <AppIcon name="arrow-left" :size="14" />
      Back to sign in
    </NuxtLink>

    <p class="rc-label mb-2">Account recovery</p>
    <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Reset your password</h1>
    <p class="mt-2 text-sm leading-relaxed text-muted">
      Enter the email on your account and we’ll prepare a reset link. For security we never confirm whether an address
      is registered.
    </p>

    <form class="mt-7 space-y-4" novalidate @submit.prevent="onSubmit">
      <AppInput
        v-model="email"
        label="Email address"
        type="email"
        inputmode="email"
        autocomplete="email"
        placeholder="you@example.com"
        icon="mail"
        required
        :error="error"
      />
      <AppButton type="submit" block size="lg" :loading="submitting" icon-right="arrow-right">Send reset link</AppButton>
    </form>

    <div class="mt-6 rounded-xl border border-line bg-surface-2 p-3 text-[11px] leading-relaxed text-muted">
      <span class="font-medium text-ink">Preview note:</span> the password reset API and email delivery are not
      connected. The next screen demonstrates the interface states only.
    </div>
  </div>
</template>
