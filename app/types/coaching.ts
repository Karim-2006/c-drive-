import type { ISODateString } from './user'

export type ChatRole = 'user' | 'assistant'

export interface CoachMessage {
  id: string
  role: ChatRole
  content: string
  createdAt: ISODateString
  /** Marked when the message is a local demonstration, not AI output. */
  isDemo?: boolean
  pending?: boolean
  error?: boolean
}

export interface CoachSuggestion {
  id: string
  label: string
  prompt: string
}

export interface TrainingDrill {
  id: string
  title: string
  focus: string
  durationMinutes: number
  intensity: 'low' | 'medium' | 'high'
  description: string
  completed: boolean
}

export interface TrainingPlan {
  id: string
  weekLabel: string
  goal: string
  drills: TrainingDrill[]
  isDemo: boolean
}
