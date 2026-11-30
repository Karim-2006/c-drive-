<script setup lang="ts">
import { reactive, ref } from 'vue'
import { passwordStrength } from '~/utils/validation'

definePageMeta({ layout: 'auth' })
useHead({ title: 'Set a new password' })

const { auth, resetPassword } = useAuth()
const form = reactive({ password: '', confirm: '' })
const errors = reactive<{ password?: string; confirm?: string }>({})
const submitting = ref(false)

async function onSubmit() {
  errors.password =
    form.password.length < 8
      ? 'Use at least 8 characters.'
      : passwordStrength(form.password).score < 3
        ? 'Add an uppercase letter, a number or a symbol.'
        : undefined
  errors.confirm = form.confirm !== form.password ? 'Passwords do not match.' : undefined
  if (errors.password || errors.confirm) return
  submitting.value = true
  await resetPassword(form.password)
  submitting.value = false
}
</script>

<template>
  <div>
    <p class="rc-label mb-2">New credentials</p>
    <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Set a new password</h1>
    <p class="mt-2 text-sm leading-relaxed text-muted">Choose a password you have not used before on Rally Coach.</p>

    <form class="mt-7 space-y-4" novalidate @submit.prevent="onSubmit">
      <div>
        <AppInput
          v-model="form.password"
          label="New password"
          type="password"
          autocomplete="new-password"
          placeholder="At least 8 characters"
          icon="lock"
          required
          :error="errors.password"
        />
        <div class="mt-2"><PasswordStrength :password="form.password" /></div>
      </div>
      <AppInput
        v-model="form.confirm"
        label="Confirm new password"
        type="password"
        autocomplete="new-password"
        placeholder="Re-enter your password"
        icon="lock"
        required
        :error="errors.confirm"
      />

      <div v-if="auth.error" class="rounded-xl border border-negative/30 bg-negative/10 px-3 py-2.5 text-xs text-negative" role="alert">
        {{ auth.error }}
      </div>

      <AppButton type="submit" block size="lg" :loading="submitting">Update password</AppButton>
    </form>

    <p class="mt-5 text-center text-xs text-subtle">
      Remembered it?
      <NuxtLink to="/auth/login" class="font-medium text-lime-text hover:underline">Back to sign in</NuxtLink>
    </p>
  </div>
</template>
