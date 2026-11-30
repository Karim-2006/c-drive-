import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { BillingInterval, Plan, PlanId, Subscription } from '~/types'
import { getPlan, plans } from '~/config/plans'
import { demoCredits, demoInvoices, demoSubscription, demoUsage } from '~/data/demo/subscription'

/**
 * Subscription + credits facade.
 * No payment provider is connected: plan changes are applied to local demo state only
 * and every screen states this explicitly.
 */
export const useSubscriptionStore = defineStore('subscription', () => {
  const subscription = ref<Subscription>({ ...demoSubscription })
  const credits = ref({ ...demoCredits })
  const usage = ref([...demoUsage])
  const invoices = ref([...demoInvoices])
  const paymentProvider = ref<'not-connected' | 'configured'>('not-connected')
  const pendingPlanId = ref<PlanId | null>(null)
  const billingInterval = ref<BillingInterval>(demoSubscription.interval)
  const lastMessage = ref<string | null>(null)

  const plan = computed<Plan>(() => getPlan(subscription.value.planId))
  const isPaid = computed(() => plan.value.price.monthly > 0)
  const creditPercent = computed(() => {
    if (!credits.value.total) return 0
    return Math.round((credits.value.remaining / credits.value.total) * 100)
  })
  const lowCredits = computed(() => credits.value.remaining <= Math.max(2, credits.value.total * 0.1))
  const nextPlan = computed<Plan | null>(() => {
    const order: PlanId[] = ['free', 'starter', 'pro', 'elite']
    const index = order.indexOf(subscription.value.planId)
    return index >= 0 && index < order.length - 1 ? plans[index + 1] : null
  })
  const availableUpgrades = computed(() =>
    plans.filter((item) => item.price.monthly > plan.value.price.monthly)
  )

  function setPlan(planId: PlanId, interval: BillingInterval = billingInterval.value, demo = true) {
    subscription.value = {
      ...subscription.value,
      planId,
      interval,
      status: planId === 'free' ? 'active' : 'active',
      renewsAt: new Date(Date.now() + 30 * 86400000).toISOString(),
      cancelAtPeriodEnd: false
    }
    const allowance = getPlan(planId).analysesPerMonth
    credits.value = {
      ...credits.value,
      total: allowance ?? 200,
      remaining: allowance ?? 200,
      usedThisCycle: 0
    }
    lastMessage.value = demo
      ? 'Plan updated in this browser session only — payments are not connected.'
      : 'Plan updated.'
    pendingPlanId.value = null
  }

  function requestPlanChange(planId: PlanId, interval: BillingInterval = billingInterval.value) {
    pendingPlanId.value = planId
    billingInterval.value = interval
    return {
      requiresPayment: planId !== subscription.value.planId && getPlan(planId).price.monthly > 0
    }
  }

  function cancelPendingChange() {
    pendingPlanId.value = null
  }

  function cancelSubscription() {
    subscription.value = { ...subscription.value, cancelAtPeriodEnd: true }
    lastMessage.value = 'Cancellation scheduled for the end of the current period.'
  }

  function resumeSubscription() {
    subscription.value = { ...subscription.value, cancelAtPeriodEnd: false }
    lastMessage.value = 'Subscription resumed.'
  }

  function consumeCredit(): boolean {
    if (!credits.value.total) {
      credits.value = { ...credits.value, remaining: Math.max(0, credits.value.remaining - 1) }
      return true
    }
    if (credits.value.remaining <= 0) return false
    credits.value = {
      ...credits.value,
      remaining: credits.value.remaining - 1,
      usedThisCycle: credits.value.usedThisCycle + 1
    }
    return true
  }

  function refundCredit() {
    credits.value = {
      ...credits.value,
      remaining: Math.min(credits.value.total, credits.value.remaining + 1),
      usedThisCycle: Math.max(0, credits.value.usedThisCycle - 1)
    }
  }

  function addUsage(entry: { description: string; credits: number; type: 'analysis' | 'renewal' | 'topup' | 'refund' }) {
    usage.value = [
      {
        id: `u-${Date.now().toString(36)}`,
        date: new Date().toISOString(),
        ...entry
      },
      ...usage.value
    ]
  }

  function hasFeature(feature: 'coaching' | 'progress' | 'advanced' | 'cloud'): boolean {
    const index = plans.findIndex((item) => item.id === subscription.value.planId)
    const required = { progress: 1, advanced: 2, coaching: 2, cloud: 3 }
    return index >= required[feature]
  }

  return {
    subscription,
    plan,
    plans,
    credits,
    usage,
    invoices,
    paymentProvider,
    pendingPlanId,
    billingInterval,
    lastMessage,
    isPaid,
    creditPercent,
    lowCredits,
    nextPlan,
    availableUpgrades,
    setPlan,
    requestPlanChange,
    cancelPendingChange,
    cancelSubscription,
    resumeSubscription,
    consumeCredit,
    refundCredit,
    addUsage,
    hasFeature
  }
})
