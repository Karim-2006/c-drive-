<script setup lang="ts">
import { mobileSecondaryNav } from '~/config/navigation'

const open = defineModel<boolean>('open', { default: false })
const auth = useAuthStore()
const user = useUserStore()
const subscription = useSubscriptionStore()
const router = useRouter()

async function logout() {
  open.value = false
  auth.logout()
  await router.push('/')
}
</script>

<template>
  <BottomSheet v-model:open="open" title="More" description="Everything else in your workspace">
    <div class="mb-4 flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
      <AppAvatar :name="user.profile.fullName" :src="user.profile.avatarUrl" size="md" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-ink">{{ user.profile.fullName }}</p>
        <p class="truncate text-xs text-subtle">{{ subscription.plan.name }} plan · {{ subscription.credits.remaining }} credits</p>
      </div>
      <AppBadge variant="lime">{{ user.country.flag }} {{ user.country.code }}</AppBadge>
    </div>

    <ul class="space-y-1">
      <li v-for="item in mobileSecondaryNav" :key="item.to">
        <NuxtLink
          :to="item.to"
          class="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2"
          @click="open = false"
        >
          <span class="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
            <AppIcon :name="item.icon" :size="17" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium text-ink">{{ item.label }}</span>
            <span v-if="item.description" class="block truncate text-xs text-subtle">{{ item.description }}</span>
          </span>
          <AppIcon name="chevron-right" :size="16" class="text-subtle" />
        </NuxtLink>
      </li>
    </ul>

    <button
      type="button"
      class="mt-3 flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-negative/10"
      @click="logout"
    >
      <span class="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface-2 text-negative">
        <AppIcon name="log-out" :size="17" />
      </span>
      <span class="text-sm font-medium text-negative">Log out</span>
    </button>
  </BottomSheet>
</template>
