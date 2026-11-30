import type { AuthCredentials, SignupPayload } from '~/types'

/** Thin screen-facing wrapper around the auth store with navigation side-effects. */
export function useAuth() {
  const auth = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  const redirectTarget = computed(() => {
    const target = route.query.redirect
    return typeof target === 'string' && target.startsWith('/') ? target : '/dashboard'
  })

  async function login(credentials: AuthCredentials) {
    const result = await auth.login(credentials)
    if (result.ok) {
      await router.push(auth.isOnboarded ? redirectTarget.value : '/onboarding')
    }
    return result
  }

  async function signup(payload: SignupPayload) {
    const result = await auth.signup(payload)
    if (result.ok) {
      await router.push('/onboarding')
    }
    return result
  }

  function logout(redirect = '/') {
    auth.logout()
    return router.push(redirect)
  }

  async function requestReset(email: string) {
    const result = await auth.requestPasswordReset(email)
    if (result.ok) await router.push({ path: '/auth/verify', query: { mode: 'reset', email } })
    return result
  }

  async function resetPassword(password: string) {
    const result = await auth.resetPassword(password)
    if (result.ok) {
      await router.push({ path: '/auth/success', query: { mode: 'password' } })
    }
    return result
  }

  return { auth, login, signup, logout, requestReset, resetPassword, redirectTarget }
}
