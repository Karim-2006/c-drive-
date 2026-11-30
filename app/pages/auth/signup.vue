<script setup lang="ts">
import { reactive, ref } from 'vue'
import { isEmail, passwordStrength, isUsername } from '~/utils/validation'

definePageMeta({ layout: 'auth' })
useHead({ title: 'Create account' })

const { auth, signup } = useAuth()
const form = reactive({ fullName: '', email: '', password: '', confirm: '', accept: false })
const errors = reactive<Record<string, string | undefined>>({})
const submitting = ref(false)
const showTerms = ref(false)

function validate() {
  errors.fullName = form.fullName.trim().length < 2 ? 'Enter your full name.' : undefined
  errors.email = !isEmail(form.email) ? 'Enter a valid email address.' : undefined
  errors.password =
    form.password.length < 8
      ? 'Use at least 8 characters.'
      : passwordStrength(form.password).score < 3
        ? 'Add an uppercase letter, a number or a symbol.'
        : undefined
  errors.confirm = form.confirm !== form.password ? 'Passwords do not match.' : undefined
  errors.accept = form.accept ? undefined : 'Accept the terms to continue.'
  return !Object.values(errors).some(Boolean)
}

async function onSubmit() {
  auth.clearErrors()
  if (!validate()) return
  submitting.value = true
  await signup({
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    password: form.password,
    acceptTerms: form.accept
  })
  submitting.value = false
}

const usernamePreview = computed(() => {
  const base = form.fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, '')
  return base ? `@${base}` : '@username'
})
</script>

<template>
  <div>
    <div class="mb-6">
      <p class="rc-label mb-2">Get started</p>
      <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Create your Rally Coach account</h1>
      <p class="mt-2 text-sm leading-relaxed text-muted">Email and password only — you can add sport details next.</p>
    </div>

    <form class="space-y-4" novalidate @submit.prevent="onSubmit">
      <AppInput
        v-model="form.fullName"
        label="Full name"
        autocomplete="name"
        placeholder="Alex Chen"
        icon="user"
        required
        :error="errors.fullName"
        :hint="`Profile preview: ${usernamePreview}`"
      />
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
        <AppInput
          v-model="form.password"
          label="Password"
          type="password"
          autocomplete="new-password"
          placeholder="Create a password"
          icon="lock"
          required
          :error="errors.password"
        />
        <div class="mt-2">
          <PasswordStrength :password="form.password" />
        </div>
      </div>
      <AppInput
        v-model="form.confirm"
        label="Confirm password"
        type="password"
        autocomplete="new-password"
        placeholder="Re-enter your password"
        icon="lock"
        required
        :error="errors.confirm"
      />

      <AppCheckbox v-model="form.accept" :error="errors.accept">
        I agree to the
        <button type="button" class="font-medium text-lime-text hover:underline" @click.stop="showTerms = true">Terms of service</button>
        and
        <NuxtLink to="/legal/privacy" class="font-medium text-lime-text hover:underline" @click.stop>Privacy policy</NuxtLink>.
      </AppCheckbox>

      <div v-if="auth.error" class="flex items-start gap-2 rounded-xl border border-negative/30 bg-negative/10 px-3 py-2.5 text-xs text-negative" role="alert">
        <AppIcon name="alert-circle" :size="15" class="mt-0.5" />
        <span>{{ auth.error }}</span>
      </div>

      <AppButton type="submit" block size="lg" :loading="submitting" icon-right="arrow-right">Create account</AppButton>
    </form>

    <p class="mt-5 text-center text-[13px] text-muted">
      Already have an account?
      <NuxtLink to="/auth/login" class="font-semibold text-lime-text hover:underline">Sign in</NuxtLink>
    </p>

    <AppModal v-model:open="showTerms" title="Terms of service" description="Preview summary" size="md">
      <p class="text-sm leading-relaxed text-muted">
        Rally Coach provides informational motion analysis for training. It is not medical advice. Analysis output in
        this Phase 01 preview is demonstration data and does not describe your actual movement. No payments are taken.
      </p>
      <p class="mt-3 text-sm leading-relaxed text-muted">The full policy is available in the legal section.</p>
      <template #footer>
        <AppButton variant="secondary" to="/legal/terms" icon-right="external-link">Read full terms</AppButton>
        <AppButton @click="showTerms = false; form.accept = true">Agree &amp; close</AppButton>
      </template>
    </AppModal>
  </div>
</template>
