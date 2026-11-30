<script setup lang="ts">
import { ref } from 'vue'
import { marketingNav } from '~/config/navigation'

const auth = useAuthStore()
const mobileOpen = ref(false)
const route = useRoute()

const footerGroups = [
  {
    label: 'Product',
    links: [
      { label: 'Features', to: '/#features' },
      { label: 'Sports', to: '/#sports' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Rankings', to: '/rankings' }
    ]
  },
  {
    label: 'Support',
    links: [
      { label: 'Help centre', to: '/help' },
      { label: 'Contact support', to: '/help#contact' },
      { label: 'Report an issue', to: '/help#contact' },
      { label: 'FAQ', to: '/help#faq' }
    ]
  },
  {
    label: 'Legal',
    links: [
      { label: 'Terms of service', to: '/legal/terms' },
      { label: 'Privacy policy', to: '/legal/privacy' },
      { label: 'Cookie settings', to: '/legal/privacy#cookies' }
    ]
  }
]

const closeMobile = () => (mobileOpen.value = false)
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header class="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <BrandLogo />

        <nav class="hidden items-center gap-1 md:flex" aria-label="Marketing">
          <NuxtLink
            v-for="item in marketingNav"
            :key="item.to"
            :to="item.to"
            class="rounded-full px-3.5 py-2 text-[13px] font-medium text-muted transition hover:bg-surface-2 hover:text-ink"
            :class="route.path === item.to ? 'text-ink' : ''"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-2">
          <ThemeToggle compact class="hidden sm:inline-flex" />
          <NuxtLink
            v-if="!auth.isAuthenticated"
            to="/auth/login"
            class="hidden rounded-full px-3 py-2 text-[13px] font-medium text-muted transition hover:text-ink sm:inline-flex"
          >
            Sign in
          </NuxtLink>
          <AppButton :to="auth.isAuthenticated ? '/dashboard' : '/auth/signup'" size="sm" icon-right="arrow-right">
            {{ auth.isAuthenticated ? 'Dashboard' : 'Get started' }}
          </AppButton>
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-muted md:hidden"
            aria-label="Open menu"
            :aria-expanded="mobileOpen"
            @click="mobileOpen = true"
          >
            <AppIcon name="menu" :size="18" />
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-line bg-navy">
      <div class="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <BrandLogo />
            <p class="mt-4 max-w-xs text-[13px] leading-relaxed text-muted">
              AI-powered motion analysis for racket sports. Built for players who want measurable progress, not guesses.
            </p>
            <div class="mt-4 flex items-center gap-2">
              <AppBadge variant="warning">Phase 01 preview</AppBadge>
              <AppBadge variant="outline">Demo data</AppBadge>
            </div>
          </div>
          <div v-for="group in footerGroups" :key="group.label">
            <p class="rc-label mb-3">{{ group.label }}</p>
            <ul class="space-y-2">
              <li v-for="link in group.links" :key="link.label + link.to">
                <NuxtLink :to="link.to" class="text-[13px] text-muted transition hover:text-ink">{{ link.label }}</NuxtLink>
              </li>
            </ul>
          </div>
        </div>
        <div class="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p class="text-xs text-subtle">© {{ new Date().getFullYear() }} Rally Coach. All rights reserved.</p>
          <p class="text-xs text-subtle">Built mobile-first · Nuxt 3 · Vue 3 · TypeScript</p>
        </div>
      </div>
    </footer>

    <BottomSheet v-model:open="mobileOpen" title="Menu">
      <nav class="space-y-1">
        <NuxtLink
          v-for="item in marketingNav"
          :key="item.to"
          :to="item.to"
          class="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-ink transition hover:bg-surface-2"
          @click="closeMobile"
        >
          {{ item.label }}
          <AppIcon name="chevron-right" :size="16" class="text-subtle" />
        </NuxtLink>
      </nav>
      <div class="mt-4 space-y-2">
        <AppButton block :to="auth.isAuthenticated ? '/dashboard' : '/auth/login'" variant="secondary" @click="closeMobile">
          {{ auth.isAuthenticated ? 'Go to dashboard' : 'Sign in' }}
        </AppButton>
        <AppButton v-if="!auth.isAuthenticated" block to="/auth/signup" @click="closeMobile">Create account</AppButton>
      </div>
      <div class="mt-4 flex items-center justify-between rounded-xl border border-line bg-surface-2 p-3">
        <span class="text-xs text-muted">Appearance</span>
        <ThemeToggle />
      </div>
    </BottomSheet>
  </div>
</template>
