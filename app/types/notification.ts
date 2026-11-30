import type { ISODateString } from './user'

export type NotificationCategory =
  | 'analysis'
  | 'training'
  | 'subscription'
  | 'payment'
  | 'credits'
  | 'achievement'
  | 'system'

export interface AppNotification {
  id: string
  category: NotificationCategory
  title: string
  body: string
  createdAt: ISODateString
  read: boolean
  /** Optional in-app destination. */
  href?: string
  /** Optional action label, e.g. "View report". */
  actionLabel?: string
  /** Demo fixtures are flagged so they are never mistaken for live events. */
  isDemo?: boolean
}
