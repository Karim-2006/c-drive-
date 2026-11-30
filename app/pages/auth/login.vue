<script setup lang="ts">
import { reactive, ref } from 'vue'
import { isEmail } from '~/utils/validation'
import { demoCredentials } from '~/data/demo/user'

definePageMeta({ layout: 'auth' })
useHead({ title: 'Sign in' })

const { auth, login } = useAuth()
const form = reactive({ email: '', password: '' })
const errors = reactive<{ email?: string; password?: string }>({})
const submitting = ref(false)

function validate() {
  errors.email = !form.email ? 'Enter your email address.' : !isEmail(form.email) ? 'Enter a valid email address.' : undefined
  errors.password = !form.password
    ? 'Enter your password.'
    : form.password.length < 8
      ? 'Password must be at least 8 characters.'
      : undefined
  return !errors.email && !errors.password
}

async function onSubmit() {
  auth.clearErrors()
  if (!validate()) return
  submitting.value = true
  await login({ email: form.email.trim(), password: form.password })
  submitting.value = false
}

function useDemo() {
  form.email = demoCredentials.email
  form.password = demoCredentials.password
  errors.email = undefined
  errors.password = undefined
}
</script>

<template>
  <div>
    <div class="mb-7">
      <p class="rc-label mb-2">Welcome back</p>
      <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Sign in to continue your journey</h1>
      <p class="mt-2 text-sm leading-relaxed text-muted">Your reports, progress and training plan are waiting.</p>
    </div>

    <div class="mb-5 rounded-xl border border-line bg-surface-2 p-3">
      <div class="flex items-start gap-2">
        <AppIcon name="info" :size="15" class="mt-0.5 text-info" />
        <div class="min-w-0 flex-1">
          <p class="text-[12px] font-medium text-ink">Preview authentication</p>
          <p class="mt-0.5 text-[11px] leading-relaxed text-muted">
            No auth API is connected. Any valid email and an 8+ character password signs you in locally.
          </p>
          <button type="button" class="mt-1.5 text-[11px] font-semibold text-lime-text underline-offset-2 hover:underline" @click="useDemo">
            Use demo credentials
          </button>
        </div>
      </div>
    </div>

    <form class="space-y-4" novalidate @submit.prevent="onSubmit">
      <AppInput
        v-model="form.email"
        label="Email address"
        type="email"
        inputmode="email"
        autocomplete="email"
        placeholder="you@example.com"
        icon="mail"
        required
        :error="errors.email || auth.fieldErrors.email"
      />

      <div>
        <div class="mb-1.5 flex items-center justify-between">
          <span class="text-[13px] font-medium text-muted">Password <span class="text-lime-text">*</span></span>
          <NuxtLink to="/auth/forgot-password" class="text-[11px] font-medium text-lime-text hover:underline">Forgot password?</NuxtLink>
        </div>
        <AppInput
          v-model="form.password"
          type="password"
          autocomplete="current-password"
          placeholder="Enter your password"
          icon="lock"
          :error="errors.password || auth.fieldErrors.password"
        />
      </div>

      <div v-if="auth.error" class="flex items-start gap-2 rounded-xl border border-negative/30 bg-negative/10 px-3 py-2.5 text-xs text-negative" role="alert">
        <AppIcon name="alert-circle" :size="15" class="mt-0.5" />
        <span>{{ auth.error }}</span>
      </div>

      <AppButton type="submit" block size="lg" :loading="submitting" icon-right="arrow-right">Sign in</AppButton>
    </form>

    <p class="mt-6 text-center text-[13px] text-muted">
      Don’t have an account?
      <NuxtLink to="/auth/signup" class="font-semibold text-lime-text hover:underline">Create one</NuxtLink>
    </p>
  </div>
</template>
