import type { ISODateString } from './user'

export type PlanId = 'free' | 'starter' | 'pro' | 'elite'

export type BillingInterval = 'monthly' | 'annual'

export interface PlanFeature {
  label: string
  /** Included, excluded, or a descriptive value. */
  value: boolean | string
  highlight?: boolean
}

export interface Plan {
  id: PlanId
  name: string
  tagline: string
  /** Prices in minor units (cents) to avoid floating point errors. */
  price: Record<BillingInterval, number>
  currency: string
  /** Monthly analysis credits. `null` = unlimited. */
  analysesPerMonth: number | null
  features: PlanFeature[]
  ctaLabel: string
  recommended?: boolean
  badge?: string
}

export interface Subscription {
  planId: PlanId
  interval: BillingInterval
  status: 'active' | 'trialing' | 'cancelled' | 'past_due' | 'inactive'
  renewsAt: ISODateString | null
  startedAt: ISODateString | null
  cancelAtPeriodEnd: boolean
}

export interface CreditBalance {
  remaining: number
  total: number
  resetsAt: ISODateString
  usedThisCycle: number
}

export interface UsageEntry {
  id: string
  description: string
  credits: number
  date: ISODateString
  type: 'analysis' | 'renewal' | 'topup' | 'refund'
}

export interface Invoice {
  id: string
  number: string
  date: ISODateString
  amount: number
  currency: string
  status: 'paid' | 'open' | 'void'
  planName: string
  downloadUrl: string | null
}

export type PaymentProviderStatus = 'not-connected' | 'configured'

export interface SubscriptionState {
  subscription: Subscription
  credits: CreditBalance
  usage: UsageEntry[]
  invoices: Invoice[]
  paymentProvider: PaymentProviderStatus
}
