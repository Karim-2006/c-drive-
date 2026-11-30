<script setup lang="ts">
import { computed } from 'vue'
import type { BillingInterval, Plan } from '~/types'
import { annualSavingPercent, formatMoney } from '~/config/plans'

const props = defineProps<{ plan: Plan | null; interval: BillingInterval }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ (event: 'confirm', plan: Plan): void }>()

const total = computed(() => (props.plan ? formatMoney(props.plan.price[props.interval], props.plan.currency) : '—'))
const saving = computed(() => (props.plan ? annualSavingPercent(props.plan) : 0))
</script>

<template>
  <AppModal
    v-model:open="open"
    :title="plan ? `Continue with ${plan.name}` : 'Choose a plan'"
    description="Review the plan summary before continuing."
    size="sm"
  >
    <div v-if="plan" class="space-y-3">
      <div class="rounded-xl border border-line bg-surface-2 p-3">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-[13px] font-semibold text-ink">{{ plan.name }}</p>
            <p class="text-[11px] text-subtle">{{ plan.tagline }}</p>
          </div>
          <div class="text-right">
            <p class="font-display text-lg font-semibold text-ink">{{ total }}</p>
            <p class="text-[10px] text-subtle">{{ plan.price.monthly === 0 ? 'forever' : interval === 'monthly' ? 'per month' : 'per year' }}</p>
          </div>
        </div>
        <div class="mt-2 flex flex-wrap gap-1.5">
          <AppBadge variant="neutral" icon="scan">
            {{ plan.analysesPerMonth === null ? 'Unlimited analyses' : `${plan.analysesPerMonth} analyses / month` }}
          </AppBadge>
          <AppBadge v-if="interval === 'annual' && saving" variant="positive">Save {{ saving }}%</AppBadge>
        </div>
      </div>

      <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
        <p class="font-semibold">Payments are not connected</p>
        <p class="mt-1 opacity-90">
          No card details are collected and no charge is made. Confirming applies the plan to local demonstration state so
          you can review the upgraded interface.
        </p>
      </div>

      <ul class="space-y-1.5">
        <li v-for="feature in plan.features.slice(0, 4)" :key="feature.label" class="flex items-start gap-2 text-[11px] text-muted">
          <AppIcon :name="feature.value ? 'check' : 'x'" :size="12" :class="feature.value ? 'mt-0.5 text-lime-text' : 'mt-0.5 text-subtle'" />
          {{ feature.label }}
        </li>
      </ul>
    </div>

    <template #footer>
      <AppButton variant="ghost" @click="open = false">Not now</AppButton>
      <AppButton :disabled="!plan" icon-right="arrow-right" @click="plan && emit('confirm', plan)">
        Apply demo plan
      </AppButton>
    </template>
  </AppModal>
</template>
