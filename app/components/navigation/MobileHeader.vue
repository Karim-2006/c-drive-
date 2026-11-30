<script setup lang="ts">
import { pageTitleForPath } from '~/config/navigation'
const route = useRoute()
const notifications = useNotificationStore()
const user = useUserStore()
const title = computed(() => pageTitleForPath(route.path))
const isHome = computed(() => route.path === '/dashboard')
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-xl lg:hidden">
    <div class="safe-top">
      <div class="flex h-14 items-center justify-between gap-2 px-4">
        <div class="flex min-w-0 items-center gap-2">
          <BrandLogo v-if="isHome" size="sm" />
          <div v-else class="flex min-w-0 items-center gap-2">
            <NuxtLink
              to="/dashboard"
              class="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface text-muted"
              aria-label="Back to dashboard"
            >
              <AppIcon name="chevron-left" :size="16" />
            </NuxtLink>
            <h1 class="truncate text-[15px] font-semibold text-ink">{{ title }}</h1>
          </div>
        </div>

        <div class="flex items-center gap-1.5">
          <ThemeToggle compact />
          <NuxtLink
            to="/notifications"
            class="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-ink"
            aria-label="Notifications"
          >
            <AppIcon name="bell" :size="17" />
            <span
              v-if="notifications.hasUnread"
              class="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-bg bg-lime"
              aria-hidden="true"
            />
          </NuxtLink>
          <NuxtLink to="/profile" aria-label="Your profile">
            <AppAvatar :name="user.profile.fullName" size="sm" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </header>
</template>
