import type { User, UserPreferences } from '~/types'
import { daysAgo } from '~/utils/date'

export const defaultPreferences: UserPreferences = {
  theme: 'dark',
  locale: 'en',
  units: 'metric',
  notifications: {
    analysisComplete: true,
    analysisFailed: true,
    trainingReminder: true,
    subscriptionRenewal: true,
    paymentStatus: true,
    lowCredits: true,
    achievements: true,
    productUpdates: false
  },
  privacy: {
    publicProfile: true,
    showStats: true,
    appearInLeaderboard: false,
    shareAnalysisWithCoach: false
  }
}

/**
 * Demonstration athlete used until the auth/profile API is connected.
 * Every screen that renders these values labels them as demonstration data.
 */
export const demoUser: User = {
  id: 'user-demo-alex',
  profile: {
    fullName: 'Alex Chen',
    username: 'alexchen',
    email: 'alex@rallycoach.app',
    avatarUrl: null,
    countryCode: 'IN',
    primarySport: 'tennis',
    sports: ['tennis', 'badminton'],
    playingStyle: 'aggressive-baseliner',
    experience: 'advanced',
    goals: ['consistency', 'power', 'footwork'],
    dominantHand: 'right',
    heightCm: 178,
    weightKg: 72,
    birthYear: 2001,
    bio: 'Club-level tennis player working on a heavier forehand and faster recovery.',
    memberSince: daysAgo(214),
    onboarded: true
  },
  preferences: defaultPreferences,
  stats: {
    performanceScore: 92,
    performanceDelta: 6,
    totalAnalyses: 24,
    trainingStreak: 7,
    rank: 128,
    hoursTrained: 46
  },
  subscriptionPlanId: 'pro',
  createdAt: daysAgo(214)
}

export const demoCredentials = {
  email: 'alex@rallycoach.app',
  password: 'Rally2026!'
}
