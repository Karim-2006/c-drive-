<script setup lang="ts">
import { pageTitleForPath } from '~/config/navigation'
const route = useRoute()
const user = useUserStore()
const auth = useAuthStore()
const notifications = useNotificationStore()
const title = computed(() => pageTitleForPath(route.path))
const isRoot = computed(() => route.path === '/dashboard')
const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

onMounted(() => {
  if (auth.session?.email) {
    user.applyIdentity({ email: auth.session.email })
  }
})
</script>

<template>
  <div class="flex min-h-dvh bg-bg">
    <AppSidebar />

    <div class="flex min-w-0 flex-1 flex-col">
      <MobileHeader />

      <!-- Desktop top bar -->
      <header class="hidden border-b border-line bg-bg/80 px-6 py-4 backdrop-blur-xl lg:block xl:px-8">
        <div class="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h1 class="truncate text-lg font-semibold tracking-tight text-ink">
                {{ isRoot ? 'Overview' : title }}
              </h1>
              <DemoBadge label="Preview build" hint="Screens run on local demonstration data. No analysis engine or payments are connected." />
            </div>
            <p class="mt-0.5 text-xs text-subtle">
              {{ isRoot ? `${today} · ${user.primarySport?.name ?? 'Racket sports'} workspace` : today }}
            </p>
          </div>

          <div class="flex shrink-0 items-center gap-2">
            <AppButton to="/analyze" size="sm" icon="scan">New analysis</AppButton>
            <ThemeToggle compact />
            <NuxtLink
              to="/notifications"
              class="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition hover:border-line-strong hover:text-ink"
              aria-label="Notifications"
            >
              <AppIcon name="bell" :size="17" />
              <span
                v-if="notifications.hasUnread"
                class="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-lime px-1 text-[9px] font-semibold text-[#0A0D0F]"
              >
                {{ notifications.unreadCount }}
              </span>
            </NuxtLink>
            <UserMenu />
          </div>
        </div>
      </header>

      <main class="flex-1 pb-nav lg:pb-10">
        <div class="mx-auto w-full max-w-[1320px] px-4 pt-4 sm:px-6 sm:pt-6 xl:px-8">
          <slot />
        </div>
      </main>
    </div>

    <BottomNav />
  </div>
</template>
