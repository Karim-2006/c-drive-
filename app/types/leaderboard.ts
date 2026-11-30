import type { ISODateString, SportId } from './user'

export type LeaderboardScope = 'global' | 'country'
export type LeaderboardPeriod = 'weekly' | 'monthly' | 'all-time'
export type VerificationStatus = 'verified' | 'unverified' | 'demo'

export interface LeaderboardBadge {
  id: string
  label: string
  icon: 'trophy' | 'flame' | 'target' | 'zap' | 'medal'
}

export interface LeaderboardEntry {
  rank: number
  playerId: string
  username: string
  displayName: string
  avatarUrl: string | null
  countryCode: string
  countryName: string
  sport: SportId
  position: string
  skillLevel: string
  score: number
  /** True only when the score comes from a verified analysis job. */
  verification: VerificationStatus
  badges: LeaderboardBadge[]
  analysesCount: number
  trend: 'up' | 'down' | 'flat'
  lastActive: ISODateString
}

export interface LeaderboardFilters {
  scope: LeaderboardScope
  sport: SportId
  period: LeaderboardPeriod
  skillLevel: string | 'all'
  position: string | 'all'
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[]
  total: number
  /** True when fixtures are being displayed instead of live ranking data. */
  isDemo: boolean
  updatedAt: ISODateString
}

export interface PublicPlayerProfile {
  id: string
  username: string
  displayName: string
  avatarUrl: string | null
  bio: string
  countryName: string
  countryCode: string
  sports: SportId[]
  position: string
  skillLevel: string
  rank: number | null
  performanceScore: number
  analysesCount: number
  verification: VerificationStatus
  badges: LeaderboardBadge[]
  joinedAt: ISODateString
  streak: number
  isDemo: boolean
}
