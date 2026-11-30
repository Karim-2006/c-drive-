<script setup lang="ts">
import { computed } from 'vue'
import type { BillingInterval } from '~/types'
import { annualSavingPercent, plans } from '~/config/plans'

const interval = defineModel<BillingInterval>({ default: 'monthly' })
const saving = computed(() => {
  const paid = plans.filter((plan) => plan.price.monthly > 0)
  const ratios = paid.map((plan) => annualSavingPercent(plan))
  return ratios.length ? Math.round(ratios.reduce((sum, value) => sum + value, 0) / ratios.length) : 0
})
</script>

<template>
  <div class="inline-flex items-center gap-2">
    <div class="flex rounded-full border border-line bg-surface-2 p-1" role="group" aria-label="Billing interval">
      <button
        v-for="option in [{ id: 'monthly', label: 'Monthly' }, { id: 'annual', label: 'Annual' }] as const"
        :key="option.id"
        type="button"
        class="rounded-full px-3.5 py-1.5 text-[12px] font-medium transition"
        :class="interval === option.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
        :aria-pressed="interval === option.id"
        @click="interval = option.id"
      >
        {{ option.label }}
      </button>
    </div>
    <AppBadge variant="positive" icon="zap">Save {{ saving }}%</AppBadge>
  </div>
</template>
