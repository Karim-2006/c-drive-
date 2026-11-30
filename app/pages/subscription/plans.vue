<script setup lang="ts">
import { computed, ref } from 'vue'
import { plans, planAmountLabel, annualSavingPercent } from '~/config/plans'
import type { BillingInterval, Plan } from '~/types'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Plans' })

const subscription = useSubscriptionStore()
const toast = useToast()
const interval = ref<BillingInterval>(subscription.subscription.interval)
const checkoutPlan = ref<Plan | null>(null)
const checkoutOpen = ref(false)

const currentPlanId = computed(() => subscription.subscription.planId)
const saving = computed(() => annualSavingPercent(plans[2] ?? plans[0]!))

function selectPlan(plan: Plan) {
  checkoutPlan.value = plan
  checkoutOpen.value = true
}

function confirmPlan(plan: Plan) {
  subscription.setPlan(plan.id, interval.value, true)
  checkoutOpen.value = false
  toast.success(`${plan.name} plan applied`, 'Local demo state only — no payment was taken.')
}

function billingNote(plan: Plan) {
  if (plan.id === currentPlanId.value) return 'Your current plan'
  if (plan.price.monthly === 0) return 'No card required'
  return 'Demo checkout only'
}
</script>

<template>
  <div>
    <PageHeader
      back-to="/subscription"
      back-label="Subscription"
      eyebrow="Pricing"
      title="Choose your plan"
      description="Plans are defined once in configuration. Every screen reads the same prices, limits and feature matrix."
    >
      <template #actions>
        <AppBadge variant="warning" icon="info">No payment provider</AppBadge>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
      <BillingIntervalToggle v-model="interval" />
      <p class="text-[11px] text-subtle">Annual billing saves up to {{ saving }}% · cancel anytime</p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <PlanCard
        v-for="plan in plans"
        :key="plan.id"
        :plan="plan"
        :interval="interval"
        :current-plan-id="currentPlanId"
        :selected="checkoutPlan?.id === plan.id && checkoutOpen"
        selectable
        :show-features="5"
        :billing-note="billingNote(plan)"
        @select="selectPlan"
      />
    </div>

    <div class="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div class="min-w-0 space-y-4">
        <PlanComparison :interval="interval" :current-plan-id="currentPlanId" />

        <AppCard>
          <SectionHeader title="Plan questions" subtitle="Common billing topics" />
          <div class="space-y-2">
            <AccordionItem
              v-for="faq in [
                { q: 'When do credits reset?', a: 'Credits reset at the start of each billing cycle. Unused credits do not roll over unless your plan states otherwise.' },
                { q: 'Can I switch interval later?', a: 'Yes. Switching from monthly to annual takes effect at the next renewal; the plan comparison updates to reflect the new effective price.' },
                { q: 'What happens if I downgrade?', a: 'The new limit applies from the next cycle. Analyses already completed stay available for the retention window of your new plan.' },
                { q: 'Are payments live?', a: 'No. This Phase 01 build has no payment provider connected. Confirming a plan updates local demo state only.' }
              ]"
              :key="faq.q"
              :question="faq.q"
              :answer="faq.a"
            />
          </div>
        </AppCard>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Your plan" subtitle="Current subscription" />
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[13px] font-semibold text-ink">{{ subscription.plan.name }}</p>
              <p class="text-[11px] text-subtle">{{ planAmountLabel(subscription.plan, subscription.subscription.interval) }}</p>
            </div>
            <AppBadge variant="lime">{{ subscription.credits.remaining }} credits</AppBadge>
          </div>
          <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3">
            <div class="h-full rounded-full bg-lime" :style="{ width: `${subscription.creditPercent}%` }" />
          </div>
          <AppButton class="mt-3" block size="sm" variant="secondary" to="/subscription">Manage subscription</AppButton>
        </AppCard>

        <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
          <p class="font-medium">Checkout is a preview</p>
          <p class="mt-1 opacity-90">
            The confirmation dialog applies your selection locally so you can review upgraded screens. No card is
            collected and no charge is made.
          </p>
        </div>

        <AppCard>
          <SectionHeader title="Included in every plan" subtitle="Core product" />
          <ul class="space-y-2 text-[11px] text-muted">
            <li v-for="item in ['Sport-specific analysis models', 'Camera capture guidance', 'Sample reports labelled as demo', 'Mobile PWA experience']" :key="item" class="flex items-start gap-2">
              <AppIcon name="check" :size="12" class="mt-0.5 text-lime-text" />
              {{ item }}
            </li>
          </ul>
        </AppCard>
      </aside>
    </div>

    <CheckoutModal v-model:open="checkoutOpen" :plan="checkoutPlan" :interval="interval" @confirm="confirmPlan" />
  </div>
</template>
