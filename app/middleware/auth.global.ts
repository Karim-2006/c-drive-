const PROTECTED_PREFIXES = [
  '/dashboard',
  '/analyze',
  '/analysis',
  '/coach',
  '/progress',
  '/rankings',
  '/subscription',
  '/profile',
  '/settings',
  '/notifications',
  '/video',
  '/training',
  '/onboarding',
  '/admin'
]

const AUTH_ROUTES = ['/auth/login', '/auth/signup', '/auth/verify', '/auth/forgot-password', '/auth/reset-password', '/auth/success']

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  const isProtected = PROTECTED_PREFIXES.some((prefix) => to.path === prefix || to.path.startsWith(`${prefix}/`))

  if (isProtected && !auth.isAuthenticated) {
    return navigateTo({
      path: '/auth/login',
      query: { redirect: to.fullPath }
    })
  }

  if (AUTH_ROUTES.includes(to.path) && auth.isAuthenticated) {
    // Signed-in users can still reach the reset flow from an email link.
    const allowWhenSignedIn = ['/auth/reset-password', '/auth/success', '/auth/verify']
    if (!allowWhenSignedIn.includes(to.path)) {
      return navigateTo(auth.isOnboarded ? '/dashboard' : '/onboarding')
    }
  }

  if (auth.isAuthenticated && !auth.isOnboarded && to.path !== '/onboarding' && !to.path.startsWith('/auth/')) {
    return navigateTo('/onboarding')
  }
})
