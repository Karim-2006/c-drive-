import type { Country, ExperienceLevel, SportId } from '~/types'

export const APP_NAME = 'RALLY COACH'
export const SUPPORT_EMAIL = 'support@rallycoach.app'
export const SUPPORT_HOURS = 'Monday–Friday, 09:00–18:00 IST'

export const countries: Country[] = [
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'CN', name: 'China', flag: '🇨🇳' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰' }
]

export function countryByCode(code: string | null | undefined): Country {
  return countries.find((country) => country.code === code) ?? countries[0]
}

export interface Choice<T extends string = string> {
  value: T
  label: string
  description?: string
  icon?: string
}

export const experienceLevels: Choice<ExperienceLevel>[] = [
  { value: 'beginner', label: 'Beginner', description: 'New to the sport or playing under a year', icon: 'activity' },
  { value: 'intermediate', label: 'Intermediate', description: 'Playing regularly for 1–3 years', icon: 'trending' },
  { value: 'advanced', label: 'Advanced', description: 'Competitive club or tournament level', icon: 'zap' },
  { value: 'professional', label: 'Professional', description: 'National or professional circuit', icon: 'trophy' }
]

export const playingStyles: Record<SportId, Choice[]> = {
  tennis: [
    { value: 'aggressive-baseliner', label: 'Aggressive baseliner', description: 'Dictates from the back of the court' },
    { value: 'counter-puncher', label: 'Counter-puncher', description: 'Defends and redirects pace' },
    { value: 'serve-and-volley', label: 'Serve and volley', description: 'Attacks the net behind the serve' },
    { value: 'all-court', label: 'All-court player', description: 'Adapts across the full court' }
  ],
  badminton: [
    { value: 'attacker', label: 'Attacker', description: 'Fast, smash-heavy game' },
    { value: 'defender', label: 'Defender', description: 'Retrieves and outlasts opponents' },
    { value: 'all-round', label: 'All-round', description: 'Balanced control and attack' },
    { value: 'front-court', label: 'Front-court specialist', description: 'Doubles net play and interception' }
  ],
  'table-tennis': [
    { value: 'looper', label: 'Looper', description: 'Heavy topspin from both wings' },
    { value: 'attacker', label: 'Close-table attacker', description: 'Fast, flat exchanges near the table' },
    { value: 'chopper', label: 'Chopper', description: 'Defensive backspin specialist' },
    { value: 'blocker', label: 'Blocker', description: 'Control and placement game' }
  ],
  pickleball: [
    { value: 'banger', label: 'Banger', description: 'Power drives from the baseline' },
    { value: 'dinker', label: 'Dinker', description: 'Soft game and patience at the kitchen' },
    { value: 'all-court', label: 'All-court', description: 'Mixes power and touch' },
    { value: 'doubles-net', label: 'Doubles net player', description: 'Aggressive kitchen-line hands' }
  ],
  squash: [
    { value: 'power-hitter', label: 'Power hitter', description: 'Hard, deep drives' },
    { value: 'retriever', label: 'Retriever', description: 'Court coverage and attrition' },
    { value: 'shot-maker', label: 'Shot maker', description: 'Deception and drop shots' },
    { value: 'all-court', label: 'All-court', description: 'Balanced control and movement' }
  ]
}

export const goalOptions: Choice[] = [
  { value: 'consistency', label: 'Improve consistency', description: 'Fewer unforced errors', icon: 'target' },
  { value: 'power', label: 'Add power', description: 'More racket and stroke speed', icon: 'zap' },
  { value: 'footwork', label: 'Better footwork', description: 'Faster, more balanced movement', icon: 'move' },
  { value: 'injury', label: 'Injury prevention', description: 'Cleaner mechanics and load management', icon: 'shield' },
  { value: 'competition', label: 'Competition prep', description: 'Prepare for tournaments', icon: 'trophy' },
  { value: 'technique', label: 'Rebuild technique', description: 'Fix long-standing habits', icon: 'sparkles' }
]

export const dominantHandOptions: Choice[] = [
  { value: 'right', label: 'Right-handed' },
  { value: 'left', label: 'Left-handed' }
]

export const languageOptions: Choice[] = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'ja', label: '日本語' }
]

export const themeOptions: Choice[] = [
  { value: 'dark', label: 'Dark', description: 'Deep charcoal, recommended', icon: 'moon' },
  { value: 'light', label: 'Light', description: 'Bright daylight surfaces', icon: 'sun' },
  { value: 'system', label: 'System', description: 'Match device appearance', icon: 'monitor' }
]

/** Reserved backend endpoints — surfaced in Settings so integration status is explicit. */
export const apiReadiness = [
  {
    endpoint: 'auth' as const,
    label: 'Authentication',
    path: '/api/v1/auth/*',
    method: 'POST' as const,
    status: 'planned' as const,
    description: 'Email + password sessions, verification and password reset.'
  },
  {
    endpoint: 'profile' as const,
    label: 'Profile & preferences',
    path: '/api/v1/me',
    method: 'PATCH' as const,
    status: 'planned' as const,
    description: 'Athlete profile, sport selection and settings persistence.'
  },
  {
    endpoint: 'upload' as const,
    label: 'Video upload',
    path: '/api/v1/uploads',
    method: 'POST' as const,
    status: 'planned' as const,
    description: 'Signed upload tickets for original clips.'
  },
  {
    endpoint: 'analysisJob' as const,
    label: 'Analysis job',
    path: '/api/v1/analyses',
    method: 'POST' as const,
    status: 'mocked' as const,
    description: 'Queue an analysis job and stream pipeline progress.'
  },
  {
    endpoint: 'analysisResults' as const,
    label: 'Analysis results',
    path: '/api/v1/analyses/:id',
    method: 'GET' as const,
    status: 'mocked' as const,
    description: 'Metrics, phases, joint angles and coaching findings.'
  },
  {
    endpoint: 'coaching' as const,
    label: 'AI coaching',
    path: '/api/v1/coach/chat',
    method: 'POST' as const,
    status: 'planned' as const,
    description: 'Conversational coaching grounded in the athlete’s reports.'
  },
  {
    endpoint: 'progress' as const,
    label: 'Progress',
    path: '/api/v1/progress',
    method: 'GET' as const,
    status: 'mocked' as const,
    description: 'Time-series performance data and personal bests.'
  },
  {
    endpoint: 'leaderboard' as const,
    label: 'Leaderboard',
    path: '/api/v1/leaderboard',
    method: 'GET' as const,
    status: 'mocked' as const,
    description: 'Verified rankings across scopes and periods.'
  },
  {
    endpoint: 'subscription' as const,
    label: 'Subscription',
    path: '/api/v1/subscription',
    method: 'GET' as const,
    status: 'planned' as const,
    description: 'Plan state, credit balance, usage and invoices.'
  },
  {
    endpoint: 'payment' as const,
    label: 'Payments',
    path: '/api/v1/billing/checkout',
    method: 'POST' as const,
    status: 'planned' as const,
    description: 'Provider-hosted checkout sessions. Not connected yet.'
  },
  {
    endpoint: 'notifications' as const,
    label: 'Notifications',
    path: '/api/v1/notifications',
    method: 'GET' as const,
    status: 'mocked' as const,
    description: 'Notification centre with read state.'
  }
]
