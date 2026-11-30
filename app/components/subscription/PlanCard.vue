<script setup lang="ts">
import { computed } from 'vue'
import type { BillingInterval, Plan, PlanId } from '~/types'
import { annualSavingPercent, formatMoney } from '~/config/plans'

const props = withDefaults(
  defineProps<{
    plan: Plan
    interval: BillingInterval
    currentPlanId?: PlanId | null
    selected?: boolean
    selectable?: boolean
    compact?: boolean
    showFeatures?: number
    billingNote?: string
  }>(),
  { currentPlanId: null, selected: false, selectable: false, compact: false, showFeatures: 5 }
)

const emit = defineEmits<{ (event: 'select', plan: Plan): void }>()

const isCurrent = computed(() => props.currentPlanId === props.plan.id)
const price = computed(() => formatMoney(props.plan.price[props.interval], props.plan.currency))
const saving = computed(() => annualSavingPercent(props.plan))
const features = computed(() => props.plan.features.slice(0, props.showFeatures))
</script>

<template>
  <div
    class="relative flex h-full flex-col rounded-2xl border bg-surface p-4 transition duration-300 sm:p-5"
    :class="[
      selected || isCurrent ? 'border-lime/55 shadow-[0_0_0_1px_rgba(212,255,84,0.18)]' : 'border-line hover:border-line-strong',
      plan.recommended && !selected ? 'border-lime/30' : ''
    ]"
  >
    <div v-if="plan.recommended" class="absolute -top-2.5 left-4">
      <span class="rounded-full bg-lime px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0A0D0F]">
        {{ plan.badge || 'Most popular' }}
      </span>
    </div>

    <div class="flex items-start justify-between gap-2">
      <div>
        <h3 class="text-[15px] font-semibold text-ink">{{ plan.name }}</h3>
        <p class="mt-0.5 text-[11px] leading-relaxed text-muted">{{ plan.tagline }}</p>
      </div>
      <AppBadge v-if="isCurrent" variant="lime">Current</AppBadge>
    </div>

    <div class="mt-4 flex items-end gap-1">
      <span class="font-display text-3xl font-semibold tracking-tight text-ink">{{ price }}</span>
      <span class="pb-1 text-[11px] text-subtle">{{ plan.price[interval] === 0 ? '' : interval === 'monthly' ? '/month' : '/year' }}</span>
    </div>
    <p v-if="interval === 'annual' && saving > 0" class="mt-1 text-[11px] font-medium text-positive">Save {{ saving }}% versus monthly</p>
    <p v-else-if="plan.price.monthly === 0" class="mt-1 text-[11px] text-subtle">Free forever</p>
    <p v-else class="mt-1 text-[11px] text-subtle">Billed monthly · cancel anytime</p>

    <div class="mt-4 flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5">
      <AppIcon name="scan" :size="13" class="text-lime-text" />
      <span class="text-[11px] text-muted">
        {{ plan.analysesPerMonth === null ? 'Unlimited analyses' : `${plan.analysesPerMonth} analyses / month` }}
      </span>
    </div>

    <ul class="mt-4 space-y-2" :class="!compact ? 'flex-1' : ''">
      <li v-for="feature in features" :key="feature.label" class="flex items-start gap-2 text-[12px] leading-relaxed">
        <AppIcon
          :name="feature.value ? 'check' : 'x'"
          :size="13"
          :class="feature.value ? 'mt-0.5 text-lime-text' : 'mt-0.5 text-subtle'"
        />
        <span :class="feature.value ? (feature.highlight ? 'font-medium text-ink' : 'text-muted') : 'text-subtle'">
          {{ feature.label }}
        </span>
      </li>
    </ul>

    <template v-if="$slots.action">
      <div class="mt-5"><slot name="action" /></div>
    </template>
    <AppButton
      v-else
      class="mt-5"
      block
      size="sm"
      :variant="isCurrent ? 'secondary' : plan.recommended || selected ? 'primary' : 'outline'"
      :disabled="isCurrent && !selectable"
      @click="emit('select', plan)"
    >
      {{ isCurrent ? 'Current plan' : plan.ctaLabel }}
    </AppButton>

    <p v-if="billingNote" class="mt-2 text-center text-[10px] text-subtle">{{ billingNote }}</p>
  </div>
</template>
