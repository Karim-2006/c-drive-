<script setup lang="ts">
import { computed } from 'vue'
import { navGroups } from '~/config/navigation'

const route = useRoute()
const auth = useAuthStore()
const user = useUserStore()
const subscription = useSubscriptionStore()

const isActive = (to: string, exact?: boolean) =>
  exact ? route.path === to : route.path === to || route.path.startsWith(`${to}/`)

const planLabel = computed(() => `${subscription.plan.name} plan`)
const creditLabel = computed(() =>
  subscription.credits.total
    ? `${subscription.credits.remaining} / ${subscription.credits.total} analyses`
    : `${subscription.credits.remaining} analyses`
)
</script>

<template>
  <aside class="hidden w-[248px] shrink-0 border-r border-line bg-navy lg:flex lg:flex-col">
    <div class="flex h-16 items-center border-b border-line px-5">
      <BrandLogo size="md" />
    </div>

    <nav class="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary">
      <div v-for="group in navGroups" :key="group.id" class="mb-5 last:mb-0">
        <p class="mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-subtle/80">{{ group.label }}</p>
        <ul class="space-y-0.5">
          <li v-for="item in group.items" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition duration-200"
              :class="
                isActive(item.to, item.exact)
                  ? 'bg-lime-soft text-lime-text'
                  : 'text-muted hover:bg-surface-2 hover:text-ink'
              "
              :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
            >
              <span
                v-if="isActive(item.to, item.exact)"
                class="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-lime"
                aria-hidden="true"
              />
              <AppIcon :name="item.icon" :size="17" />
              <span class="flex-1">{{ item.label }}</span>
              <span
                v-if="item.badge"
                class="rounded-full border border-line bg-surface px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-subtle"
              >
                {{ item.badge }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </nav>

    <div class="border-t border-line p-3">
      <NuxtLink
        to="/subscription/plans"
        class="block rounded-2xl border border-lime/25 bg-lime-soft p-3 transition hover:border-lime/45"
      >
        <div class="flex items-center justify-between">
          <span class="flex items-center gap-1.5 text-[13px] font-semibold text-lime-text">
            <AppIcon name="zap" :size="14" />
            {{ planLabel }}
          </span>
          <AppIcon name="arrow-up-right" :size="14" class="text-lime-text" />
        </div>
        <p class="mt-1 text-[11px] leading-relaxed text-muted">{{ creditLabel }}</p>
        <div class="mt-2 h-1 overflow-hidden rounded-full bg-surface-3">
          <div class="h-full rounded-full bg-lime transition-all duration-700" :style="{ width: `${subscription.creditPercent}%` }" />
        </div>
      </NuxtLink>

      <div class="mt-3 flex items-center gap-2 rounded-xl px-1 py-1">
        <AppAvatar :name="user.profile.fullName" :src="user.profile.avatarUrl" size="sm" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-[13px] font-medium text-ink">{{ user.profile.fullName }}</p>
          <p class="truncate text-[11px] text-subtle">@{{ user.profile.username }}</p>
        </div>
        <button
          type="button"
          class="grid h-8 w-8 place-items-center rounded-lg text-subtle transition hover:bg-surface-2 hover:text-ink"
          aria-label="Log out"
          @click="auth.logout(); navigateTo('/')"
        >
          <AppIcon name="log-out" :size="15" />
        </button>
      </div>
    </div>
  </aside>
</template>
