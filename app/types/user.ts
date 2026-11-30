export type ISODateString = string

export type SportId = 'tennis' | 'badminton' | 'table-tennis' | 'pickleball' | 'squash'

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'professional'

export type ThemeMode = 'dark' | 'light' | 'system'

export type LocaleCode = 'en' | 'es' | 'fr' | 'de' | 'hi' | 'ta' | 'ja'

export interface Country {
  code: string
  name: string
  flag: string
}

export interface UserPreferences {
  theme: ThemeMode
  locale: LocaleCode
  units: 'metric' | 'imperial'
  notifications: {
    analysisComplete: boolean
    analysisFailed: boolean
    trainingReminder: boolean
    subscriptionRenewal: boolean
    paymentStatus: boolean
    lowCredits: boolean
    achievements: boolean
    productUpdates: boolean
  }
  privacy: {
    publicProfile: boolean
    showStats: boolean
    appearInLeaderboard: boolean
    shareAnalysisWithCoach: boolean
  }
}

export interface AthleteProfile {
  fullName: string
  username: string
  email: string
  avatarUrl: string | null
  countryCode: string
  primarySport: SportId | null
  sports: SportId[]
  playingStyle: string | null
  experience: ExperienceLevel | null
  goals: string[]
  dominantHand: 'left' | 'right' | null
  heightCm: number | null
  weightKg: number | null
  birthYear: number | null
  bio: string
  memberSince: ISODateString
  onboarded: boolean
}

export interface UserStats {
  performanceScore: number
  performanceDelta: number
  totalAnalyses: number
  trainingStreak: number
  rank: number | null
  hoursTrained: number
}

export interface User {
  id: string
  profile: AthleteProfile
  preferences: UserPreferences
  stats: UserStats
  subscriptionPlanId: string
  createdAt: ISODateString
}

export interface AuthSession {
  token: string
  user: User
}

export interface AuthCredentials {
  email: string
  password: string
}

export interface SignupPayload extends AuthCredentials {
  fullName: string
  acceptTerms: boolean
}

export interface AuthError {
  field?: string
  message: string
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
