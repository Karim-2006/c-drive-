import type { Invoice, Subscription, UsageEntry } from '~/types'
import { daysAgo, daysFromNow } from '~/utils/date'

/** DEMONSTRATION BILLING FIXTURES — no payment provider is connected. */

export const demoSubscription: Subscription = {
  planId: 'pro',
  interval: 'monthly',
  status: 'active',
  renewsAt: daysFromNow(12, 10),
  startedAt: daysAgo(48),
  cancelAtPeriodEnd: false
}

export const demoCredits = {
  remaining: 38,
  total: 60,
  resetsAt: daysFromNow(12, 10),
  usedThisCycle: 22
}

export const demoUsage: UsageEntry[] = [
  { id: 'u1', description: 'Forehand analysis — Tennis', credits: 1, date: daysAgo(2, 18), type: 'analysis' },
  { id: 'u2', description: 'Smash analysis — Badminton', credits: 1, date: daysAgo(5, 20), type: 'analysis' },
  { id: 'u3', description: 'Topspin loop — Table tennis', credits: 1, date: daysAgo(9, 19), type: 'analysis' },
  { id: 'u4', description: 'Monthly credit renewal — Pro', credits: 60, date: daysAgo(18, 10), type: 'renewal' },
  { id: 'u5', description: 'Serve analysis — Tennis', credits: 1, date: daysAgo(16, 17), type: 'analysis' },
  { id: 'u6', description: 'Credit top-up (10 pack)', credits: 10, date: daysAgo(24, 12), type: 'topup' }
]

export const demoInvoices: Invoice[] = [
  {
    id: 'inv-2026-011',
    number: 'RC-2026-0114',
    date: daysAgo(18, 10),
    amount: 1999,
    currency: 'USD',
    status: 'paid',
    planName: 'Pro · Monthly',
    downloadUrl: null
  },
  {
    id: 'inv-2025-012',
    number: 'RC-2025-0988',
    date: daysAgo(48, 10),
    amount: 1999,
    currency: 'USD',
    status: 'paid',
    planName: 'Pro · Monthly',
    downloadUrl: null
  },
  {
    id: 'inv-2025-011',
    number: 'RC-2025-0912',
    date: daysAgo(78, 10),
    amount: 9590,
    currency: 'USD',
    status: 'paid',
    planName: 'Starter · Annual',
    downloadUrl: null
  }
]
