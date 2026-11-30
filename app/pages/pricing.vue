<script setup lang="ts">
import { computed, ref } from 'vue'
import { plans, annualSavingPercent } from '~/config/plans'
import type { BillingInterval } from '~/types'

definePageMeta({ layout: 'default' })
useHead({
  title: 'Pricing',
  meta: [{ name: 'description', content: 'Rally Coach plans: Free, Starter, Pro and Elite. Analysis credits, coaching and history tiers.' }]
})

const auth = useAuthStore()
const interval = ref<BillingInterval>('monthly')
const saving = computed(() => annualSavingPercent(plans.find((plan) => plan.id === 'pro') ?? plans[0]!))

const faq = [
  {
    q: 'What counts as an analysis?',
    a: 'One submitted clip that completes processing counts as one analysis credit. Failed jobs are refunded automatically.'
  },
  {
    q: 'Can I change plan at any time?',
    a: 'Yes — upgrades apply immediately, downgrades at the next renewal. Changing interval is available from the subscription screen.'
  },
  {
    q: 'Is there a contract?',
    a: 'No. Monthly and annual plans are both cancel-anytime; annual plans run to the end of the paid term.'
  },
  {
    q: 'Are payments live in this build?',
    a: 'No. This Phase 01 preview has no payment provider connected. Selecting a plan applies local demo state so the interface can be reviewed.'
  }
]
</script>

<template>
  <div>
    <section class="relative overflow-hidden border-b border-line">
      <div class="absolute inset-0 bg-grid-fade bg-grid opacity-25" aria-hidden="true" />
      <div class="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" aria-hidden="true" />
      <div class="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16">
        <div class="max-w-2xl">
          <AppBadge variant="lime" icon="zap" uppercase>Pricing</AppBadge>
          <h1 class="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">Plans that scale with your season.</h1>
          <p class="mt-3 text-[15px] leading-relaxed text-muted">
            Start free with three analyses a month. Upgrade when you need more credits, deeper reports or coaching that
            references your own data.
          </p>
        </div>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <BillingIntervalToggle v-model="interval" />
          <span class="text-[11px] text-subtle">Annual billing saves up to {{ saving }}%</span>
        </div>
      </div>
    </section>

    <section class="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PlanCard
          v-for="plan in plans"
          :key="plan.id"
          :plan="plan"
          :interval="interval"
          :current-plan-id="null"
          :show-features="6"
          :billing-note="plan.price.monthly === 0 ? 'No card required' : 'Demo checkout'"
        >
          <template #action>
            <AppButton
              block
              size="sm"
              :variant="plan.recommended ? 'primary' : 'outline'"
              :to="auth.isAuthenticated ? `/subscription/plans?plan=${plan.id}` : `/auth/signup?plan=${plan.id}`"
            >
              {{ plan.price.monthly === 0 ? 'Start free' : `Choose ${plan.name}` }}
            </AppButton>
          </template>
        </PlanCard>
      </div>

      <div class="mt-4 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[11px] leading-relaxed text-warning">
        <AppIcon name="alert-triangle" :size="14" class="mt-0.5 shrink-0" />
        <p>
          <span class="font-semibold">Preview pricing.</span>
          No payment provider is connected in this build. Prices and limits come from central plan configuration and can be
          reviewed end to end without a charge.
        </p>
      </div>

      <div class="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <PlanComparison :interval="interval" />
        <div class="space-y-4">
          <AppCard>
            <h2 class="text-[14px] font-semibold text-ink">Plan questions</h2>
            <div class="mt-1">
              <AccordionItem v-for="item in faq" :key="item.q" :question="item.q" :answer="item.a" />
            </div>
          </AppCard>
          <AppCard>
            <h2 class="text-[14px] font-semibold text-ink">Not sure where to start?</h2>
            <p class="mt-1 text-[11px] leading-relaxed text-muted">
              Free covers a first baseline report. Starter suits weekly training; Pro adds coaching and 36-month history.
            </p>
            <AppButton class="mt-3" block size="sm" :to="auth.isAuthenticated ? '/subscription/plans' : '/auth/signup'" icon-right="arrow-right">
              {{ auth.isAuthenticated ? 'Compare in app' : 'Create free account' }}
            </AppButton>
          </AppCard>
        </div>
      </div>
    </section>
  </div>
</template>
