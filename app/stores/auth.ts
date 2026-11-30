import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { AuthCredentials, SignupPayload } from '~/types'
import { isEmail } from '~/utils/validation'

export interface SessionPayload {
  authenticated: boolean
  email: string
  name: string
  issuedAt: string
  onboarded: boolean
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Email + password authentication facade.
 * Runs against a local demo session until `/api/v1/auth/*` exists — the same actions
 * can be swapped to real requests without touching screens.
 */
export const useAuthStore = defineStore('auth', () => {
  const session = useCookie<SessionPayload | null>('rally_session', {
    default: () => null,
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax',
    path: '/'
  })
  const pendingEmail = useCookie<string | null>('rally_pending_email', {
    default: () => null,
    maxAge: 60 * 60,
    sameSite: 'lax',
    path: '/'
  })

  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
  const error = ref<string | null>(null)
  const fieldErrors = ref<Record<string, string>>({})
  const lastAction = ref<'login' | 'signup' | 'reset' | null>(null)

  const isAuthenticated = computed(() => Boolean(session.value?.authenticated))
  const userEmail = computed(() => session.value?.email ?? '')
  const isOnboarded = computed(() => Boolean(session.value?.onboarded))

  function clearErrors() {
    error.value = null
    fieldErrors.value = {}
  }

  function setOnboarded(value: boolean) {
    if (!session.value) return
    session.value = { ...session.value, onboarded: value }
  }

  async function login(credentials: AuthCredentials): Promise<{ ok: boolean }> {
    clearErrors()
    status.value = 'loading'
    await wait(650)

    if (!isEmail(credentials.email)) {
      status.value = 'error'
      error.value = 'Enter a valid email address to continue.'
      fieldErrors.value = { email: 'Enter a valid email address.' }
      return { ok: false }
    }
    if (credentials.password.length < 8) {
      status.value = 'error'
      error.value = 'Incorrect email or password.'
      fieldErrors.value = { password: 'Password must be at least 8 characters.' }
      return { ok: false }
    }

    const nameFromEmail = credentials.email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())

    session.value = {
      authenticated: true,
      email: credentials.email,
      name: nameFromEmail,
      issuedAt: new Date().toISOString(),
      onboarded: true
    }
    const user = useUserStore()
    user.applyIdentity({ email: credentials.email })
    status.value = 'success'
    lastAction.value = 'login'
    return { ok: true }
  }

  async function signup(payload: SignupPayload): Promise<{ ok: boolean }> {
    clearErrors()
    status.value = 'loading'
    await wait(800)

    if (!isEmail(payload.email)) {
      status.value = 'error'
      error.value = 'Enter a valid email address.'
      fieldErrors.value = { email: 'Enter a valid email address.' }
      return { ok: false }
    }
    if (payload.password.length < 8) {
      status.value = 'error'
      error.value = 'Choose a password with at least 8 characters.'
      fieldErrors.value = { password: 'Use at least 8 characters.' }
      return { ok: false }
    }

    session.value = {
      authenticated: true,
      email: payload.email,
      name: payload.fullName,
      issuedAt: new Date().toISOString(),
      onboarded: false
    }
    pendingEmail.value = payload.email
    const user = useUserStore()
    user.applyIdentity({ email: payload.email, name: payload.fullName })
    user.updateProfile({ onboarded: false })
    status.value = 'success'
    lastAction.value = 'signup'
    return { ok: true }
  }

  async function requestPasswordReset(email: string): Promise<{ ok: boolean }> {
    clearErrors()
    status.value = 'loading'
    await wait(700)
    if (!isEmail(email)) {
      status.value = 'error'
      error.value = 'Enter a valid email address.'
      fieldErrors.value = { email: 'Enter a valid email address.' }
      return { ok: false }
    }
    pendingEmail.value = email
    status.value = 'success'
    lastAction.value = 'reset'
    return { ok: true }
  }

  async function resetPassword(password: string): Promise<{ ok: boolean }> {
    clearErrors()
    status.value = 'loading'
    await wait(700)
    if (password.length < 8) {
      status.value = 'error'
      error.value = 'Password must be at least 8 characters.'
      fieldErrors.value = { password: 'Use at least 8 characters.' }
      return { ok: false }
    }
    status.value = 'success'
    return { ok: true }
  }

  function logout() {
    session.value = null
    pendingEmail.value = null
    status.value = 'idle'
    clearErrors()
  }

  function markOnboarded() {
    setOnboarded(true)
  }

  return {
    session,
    pendingEmail,
    status,
    error,
    fieldErrors,
    lastAction,
    isAuthenticated,
    userEmail,
    isOnboarded,
    login,
    signup,
    requestPasswordReset,
    resetPassword,
    logout,
    markOnboarded,
    clearErrors
  }
})
