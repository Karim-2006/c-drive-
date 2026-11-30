import type { BillingInterval, Plan, PlanId } from '~/types'

/**
 * Single source of truth for pricing. Components never hardcode prices or limits.
 * Prices are stored in minor units (cents) to avoid floating-point issues.
 */
export const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Get a first read on your technique.',
    price: { monthly: 0, annual: 0 },
    currency: 'USD',
    analysesPerMonth: 3,
    ctaLabel: 'Start free',
    features: [
      { label: '3 analyses per month', value: true },
      { label: 'Basic performance report', value: true },
      { label: '30-day analysis history', value: true },
      { label: 'Progress tracking', value: false },
      { label: 'AI coaching', value: false },
      { label: 'Advanced analytics', value: false },
      { label: 'Cloud video storage', value: false }
    ]
  },
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For players building a weekly habit.',
    price: { monthly: 999, annual: 9590 },
    currency: 'USD',
    analysesPerMonth: 20,
    ctaLabel: 'Choose Starter',
    features: [
      { label: '20 analyses per month', value: true },
      { label: 'Detailed performance report', value: true },
      { label: 'Progress tracking', value: true, highlight: true },
      { label: 'Stroke-phase breakdown', value: true },
      { label: '12-month history', value: true },
      { label: 'AI coaching', value: false },
      { label: 'Advanced analytics', value: false }
    ]
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'The complete coaching workspace.',
    price: { monthly: 1999, annual: 19190 },
    currency: 'USD',
    analysesPerMonth: 60,
    recommended: true,
    badge: 'Most popular',
    ctaLabel: 'Choose Pro',
    features: [
      { label: '60 analyses per month', value: true },
      { label: 'Advanced performance report', value: true, highlight: true },
      { label: 'Personalised AI coaching', value: true, highlight: true },
      { label: 'Stroke-phase analytics', value: true },
      { label: 'Extended history (36 months)', value: true },
      { label: 'Training plans', value: true },
      { label: 'Movement trajectory & pose overlay', value: true }
    ]
  },
  {
    id: 'elite',
    name: 'Elite',
    tagline: 'Tournament-level analysis and support.',
    price: { monthly: 2999, annual: 28790 },
    currency: 'USD',
    analysesPerMonth: 200,
    ctaLabel: 'Choose Elite',
    features: [
      { label: '200 analyses per month', value: true },
      { label: 'Everything in Pro', value: true },
      { label: 'Cloud-side high-precision analysis', value: true },
      { label: 'Advanced analytics dashboard', value: true },
      { label: 'Unlimited history', value: true },
      { label: 'Premium coaching features', value: true },
      { label: 'Priority analysis queue', value: true }
    ]
  }
]

export const plansById = plans.reduce<Record<PlanId, Plan>>(
  (acc, plan) => {
    acc[plan.id] = plan
    return acc
  },
  {} as Record<PlanId, Plan>
)

export const planOrder: PlanId[] = ['free', 'starter', 'pro', 'elite']

export function getPlan(id: PlanId | string | null | undefined): Plan {
  return plansById[(id as PlanId) ?? 'free'] ?? plansById.free
}

/** Annual plans are discounted; derive the percentage from config, never hardcode. */
export function annualSavingPercent(plan: Plan): number {
  if (!plan.price.monthly) return 0
  const fullYear = plan.price.monthly * 12
  return Math.round(((fullYear - plan.price.annual) / fullYear) * 100)
}

export function formatMoney(minorUnits: number, currency = 'USD', locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: minorUnits % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(minorUnits / 100)
}

/** Price shown for a plan at a given interval, with free plans rendered as "$0". */
export function formatPlanPrice(plan: Plan, interval: BillingInterval): string {
  return formatMoney(plan.price[interval], plan.currency)
}

export function planAmountLabel(plan: Plan, interval: BillingInterval): string {
  const unit = interval === 'monthly' ? '/month' : '/year'
  return plan.price[interval] === 0 ? '$0' : `${formatPlanPrice(plan, interval)}${unit}`
}

export interface ComparisonRow {
  label: string
  group: string
  values: Record<PlanId, string | boolean>
}

/** Plan comparison matrix used on the pricing and upgrade screens. */
export const comparisonGroups = ['Analysis', 'Coaching', 'History', 'Support'] as const

export const comparisonRows: ComparisonRow[] = [
  {
    group: 'Analysis',
    label: 'Monthly analyses',
    values: { free: '3', starter: '20', pro: '60', elite: '200' }
  },
  {
    group: 'Analysis',
    label: 'Report depth',
    values: { free: 'Basic', starter: 'Detailed', pro: 'Advanced', elite: 'Advanced +' }
  },
  {
    group: 'Analysis',
    label: 'Stroke-phase breakdown',
    values: { free: false, starter: true, pro: true, elite: true }
  },
  {
    group: 'Analysis',
    label: 'Pose skeleton overlay',
    values: { free: false, starter: false, pro: true, elite: true }
  },
  {
    group: 'Analysis',
    label: 'Cloud-side high-precision mode',
    values: { free: false, starter: false, pro: false, elite: true }
  },
  {
    group: 'Coaching',
    label: 'AI coaching chat',
    values: { free: false, starter: false, pro: true, elite: true }
  },
  {
    group: 'Coaching',
    label: 'Personalised training plans',
    values: { free: false, starter: false, pro: true, elite: true }
  },
  {
    group: 'History',
    label: 'Analysis history',
    values: { free: '30 days', starter: '12 months', pro: '36 months', elite: 'Unlimited' }
  },
  {
    group: 'Support',
    label: 'Priority queue',
    values: { free: false, starter: false, pro: false, elite: true }
  },
  {
    group: 'Support',
    label: 'Email support',
    values: { free: 'Standard', starter: 'Standard', pro: 'Priority', elite: 'Dedicated' }
  }
]
