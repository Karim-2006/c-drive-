import type { IconName } from '~/config/icons'

export interface NavItem {
  label: string
  to: string
  icon: IconName
  description?: string
  badge?: string
  /** Match only the exact route (used for /dashboard so it does not stay active everywhere). */
  exact?: boolean
  /** Mobile bottom bar visibility. */
  bottom?: boolean
}

export interface NavGroup {
  id: string
  label: string
  items: NavItem[]
}

/** Desktop sidebar navigation. */
export const navGroups: NavGroup[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { label: 'Overview', to: '/dashboard', icon: 'home', exact: true, bottom: true },
      { label: 'Analyze', to: '/analyze', icon: 'scan', description: 'Upload or record a video', bottom: true },
      { label: 'Video library', to: '/video', icon: 'video' },
      { label: 'Progress', to: '/progress', icon: 'trending', description: 'Performance history', bottom: true },
      { label: 'Rankings', to: '/rankings', icon: 'trophy', bottom: true }
    ]
  },
  {
    id: 'coaching',
    label: 'Coaching',
    items: [
      { label: 'AI Coach', to: '/coach', icon: 'sparkles', badge: 'Beta' },
      { label: 'Training', to: '/training', icon: 'dumbbell' }
    ]
  },
  {
    id: 'account',
    label: 'Account',
    items: [
      { label: 'Subscription', to: '/subscription', icon: 'credit-card' },
      { label: 'Profile', to: '/profile', icon: 'user', bottom: true },
      { label: 'Notifications', to: '/notifications', icon: 'bell' },
      { label: 'Settings', to: '/settings', icon: 'settings' },
      { label: 'Help & support', to: '/help', icon: 'help' }
    ]
  }
]

export const allNavItems: NavItem[] = navGroups.flatMap((group) => group.items)

/** Mobile bottom navigation (max 5 destinations + safe-area padding). */
export const bottomNav: NavItem[] = [
  { label: 'Home', to: '/dashboard', icon: 'home', exact: true },
  { label: 'Progress', to: '/progress', icon: 'trending' },
  { label: 'Analyze', to: '/analyze', icon: 'scan' },
  { label: 'Rankings', to: '/rankings', icon: 'trophy' },
  { label: 'Profile', to: '/profile', icon: 'user' }
]

/** Extra destinations reachable from the mobile "More" sheet. */
export const mobileSecondaryNav: NavItem[] = [
  { label: 'AI Coach', to: '/coach', icon: 'sparkles', description: 'Ask about your technique' },
  { label: 'Video library', to: '/video', icon: 'video', description: 'All captured clips' },
  { label: 'Training', to: '/training', icon: 'dumbbell', description: 'Drills and weekly goals' },
  { label: 'Subscription', to: '/subscription', icon: 'credit-card', description: 'Plan and credits' },
  { label: 'Notifications', to: '/notifications', icon: 'bell', description: 'Reports and alerts' },
  { label: 'Settings', to: '/settings', icon: 'settings', description: 'Preferences and privacy' },
  { label: 'Help & support', to: '/help', icon: 'help', description: 'FAQs and contact' }
]

export const marketingNav = [
  { label: 'Features', to: '/#features' },
  { label: 'Sports', to: '/#sports' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Help', to: '/help' }
]

export const authNav: NavItem[] = []

/** Resolve a page title from the current route for the mobile top bar. */
export function pageTitleForPath(path: string): string {
  if (path.startsWith('/analysis/')) return 'Analysis report'
  if (path.startsWith('/players/')) return 'Player profile'
  if (path.startsWith('/settings')) return 'Settings'
  if (path.startsWith('/subscription')) {
    if (path.includes('plans')) return 'Plans'
    if (path.includes('billing')) return 'Billing'
    return 'Subscription'
  }
  if (path.startsWith('/analyze')) {
    if (path.includes('camera')) return 'Camera guide'
    if (path.includes('review')) return 'Review clip'
    if (path.includes('processing')) return 'Processing'
    return 'Analyze'
  }
  const item = allNavItems.find((entry) => entry.to === path)
  return item?.label ?? 'Rally Coach'
}
