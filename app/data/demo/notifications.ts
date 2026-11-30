import type { AppNotification } from '~/types'
import { daysAgo } from '~/utils/date'

/** DEMONSTRATION NOTIFICATIONS. */
export const demoNotifications: AppNotification[] = [
  {
    id: 'n1',
    category: 'analysis',
    title: 'Demo analysis ready',
    body: 'Your forehand demonstration report is available with 6 phases and 6 metrics.',
    createdAt: daysAgo(0, 8),
    read: false,
    href: '/analysis/an-tennis-forehand-01',
    actionLabel: 'View report',
    isDemo: true
  },
  {
    id: 'n2',
    category: 'training',
    title: 'Training reminder',
    body: 'Your weekly goal is 4 sessions — you have completed 3. Schedule one more.',
    createdAt: daysAgo(1, 7),
    read: false,
    href: '/training',
    actionLabel: 'Open training',
    isDemo: true
  },
  {
    id: 'n3',
    category: 'achievement',
    title: 'Achievement unlocked',
    body: '7-day training streak. Keep the momentum going.',
    createdAt: daysAgo(2, 21),
    read: false,
    href: '/progress',
    actionLabel: 'See progress',
    isDemo: true
  },
  {
    id: 'n4',
    category: 'credits',
    title: 'Credits running low',
    body: 'You have 38 of 60 analysis credits remaining this cycle.',
    createdAt: daysAgo(3, 9),
    read: true,
    href: '/subscription',
    actionLabel: 'Manage plan',
    isDemo: true
  },
  {
    id: 'n5',
    category: 'subscription',
    title: 'Renewal scheduled',
    body: 'Your Pro plan renews in 12 days. Payment provider is not connected in this build.',
    createdAt: daysAgo(4, 10),
    read: true,
    href: '/subscription',
    isDemo: true
  },
  {
    id: 'n6',
    category: 'analysis',
    title: 'Analysis failed',
    body: 'A previous clip could not be processed: player not fully in frame.',
    createdAt: daysAgo(6, 15),
    read: true,
    href: '/analyze',
    actionLabel: 'Re-upload',
    isDemo: true
  },
  {
    id: 'n7',
    category: 'payment',
    title: 'Payment receipt',
    body: 'Receipt RC-2026-0114 for $19.99 (demo invoice, no charge made).',
    createdAt: daysAgo(18, 10),
    read: true,
    href: '/subscription/billing',
    actionLabel: 'View invoices',
    isDemo: true
  },
  {
    id: 'n8',
    category: 'system',
    title: 'Frontend preview build',
    body: 'You are using the Phase 01 frontend. Analysis, payments and AI coaching run on demonstration data.',
    createdAt: daysAgo(20, 12),
    read: true,
    isDemo: true
  }
]
