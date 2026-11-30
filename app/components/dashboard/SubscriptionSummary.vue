<script setup lang="ts">
import { formatDate } from '~/utils/format'

const subscription = useSubscriptionStore()
</script>

<template>
  <div class="rc-card p-4 sm:p-5">
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <AppBadge variant="lime" uppercase>{{ subscription.plan.name }}</AppBadge>
          <DemoBadge label="Demo billing" />
        </div>
        <h2 class="mt-2 text-[15px] font-semibold text-ink">Analysis credits</h2>
        <p class="text-[11px] text-subtle">
          Resets {{ subscription.credits.resetsAt ? formatDate(subscription.credits.resetsAt) : '—' }}
        </p>
      </div>
      <AppIcon name="credit-card" :size="18" class="text-subtle" />
    </div>

    <div class="mt-4 flex items-end justify-between">
      <p class="font-display text-2xl font-semibold text-ink">
        {{ subscription.credits.remaining }}<span class="text-sm text-subtle">/{{ subscription.credits.total || '∞' }}</span>
      </p>
      <span class="text-[11px]" :class="subscription.lowCredits ? 'text-warning' : 'text-subtle'">
        {{ subscription.credits.usedThisCycle }} used this cycle
      </span>
    </div>
    <div class="mt-2 h-2 overflow-hidden rounded-full bg-surface-3">
      <div
        class="h-full rounded-full transition-[width] duration-700"
        :class="subscription.creditPercent < 20 ? 'bg-warning' : 'bg-lime'"
        :style="{ width: `${Math.max(4, subscription.creditPercent)}%` }"
      />
    </div>

    <div class="mt-4 flex gap-2">
      <AppButton size="sm" variant="secondary" block to="/subscription">Manage</AppButton>
      <AppButton size="sm" block to="/subscription/plans">Upgrade</AppButton>
    </div>
    <p class="mt-2 text-center text-[10px] text-subtle">Payment provider not connected in this preview.</p>
  </div>
</template>
