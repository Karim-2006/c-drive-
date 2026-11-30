<script setup lang="ts">
import { ref } from 'vue'
import { onClickOutside } from '@vueuse/core'

const user = useUserStore()
const auth = useAuthStore()
const subscription = useSubscriptionStore()
const menu = ref<HTMLElement | null>(null)
const open = ref(false)
const router = useRouter()

onClickOutside(menu, () => {
  open.value = false
})

const links = [
  { label: 'Profile', to: '/profile', icon: 'user' },
  { label: 'Subscription', to: '/subscription', icon: 'credit-card' },
  { label: 'Settings', to: '/settings', icon: 'settings' },
  { label: 'Help & support', to: '/help', icon: 'help' }
]

async function logout() {
  open.value = false
  auth.logout()
  await router.push('/')
}
</script>

<template>
  <div ref="menu" class="relative">
    <button
      type="button"
      class="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-2.5 transition hover:border-line-strong"
      :aria-expanded="open"
      aria-haspopup="menu"
      aria-label="Account menu"
      @click="open = !open"
    >
      <AppAvatar :name="user.profile.fullName" :src="user.profile.avatarUrl" size="sm" />
      <span class="hidden max-w-[110px] truncate text-[13px] font-medium text-ink xl:block">{{ user.profile.fullName }}</span>
      <AppIcon name="chevron-down" :size="14" class="text-subtle" :class="open ? 'rotate-180' : ''" />
    </button>

    <Transition name="menu">
      <div
        v-if="open"
        class="absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-lift"
        role="menu"
      >
        <div class="mb-1 rounded-xl bg-surface-2 px-3 py-2.5">
          <p class="truncate text-sm font-medium text-ink">{{ user.profile.fullName }}</p>
          <p class="truncate text-xs text-subtle">{{ user.profile.email }}</p>
          <div class="mt-2 flex items-center gap-1.5">
            <AppBadge variant="lime">{{ subscription.plan.name }}</AppBadge>
            <DemoBadge label="Preview" hint="This account runs on local demonstration data." />
          </div>
        </div>
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          role="menuitem"
          class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted transition hover:bg-surface-2 hover:text-ink"
          @click="open = false"
        >
          <AppIcon :name="link.icon" :size="16" />
          {{ link.label }}
        </NuxtLink>
        <div class="my-1 h-px bg-line" />
        <button
          type="button"
          role="menuitem"
          class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-negative transition hover:bg-negative/10"
          @click="logout"
        >
          <AppIcon name="log-out" :size="16" />
          Log out
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.menu-enter-active,
.menu-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.18s ease;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
