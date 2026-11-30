/**
 * Contract types for the future Rally Coach API.
 * Every response is wrapped so screens can render loading / empty / error states uniformly.
 */

export interface ApiError {
  code: string
  message: string
  field?: string
  status?: number
}

export interface ApiResponse<T> {
  data: T | null
  error: ApiError | null
  /** True when the payload came from local fixtures (no backend connected). */
  isDemo: boolean
}

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export interface UploadTicket {
  uploadUrl: string
  analysisId: string
  expiresAt: string
}

export interface AnalysisJobResponse {
  id: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  stage: string
  progress: number
}

export interface CoachChatRequest {
  conversationId?: string
  message: string
  analysisId?: string
}

export interface CoachChatResponse {
  conversationId: string
  reply: string
  suggestions: string[]
}

export type ApiEndpoint =
  | 'auth'
  | 'profile'
  | 'upload'
  | 'analysisJob'
  | 'analysisResults'
  | 'coaching'
  | 'progress'
  | 'leaderboard'
  | 'subscription'
  | 'payment'
  | 'notifications'

export interface ApiReadiness {
  endpoint: ApiEndpoint
  label: string
  /** Path reserved for the backend integration. */
  path: string
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  status: 'planned' | 'mocked' | 'connected'
  description: string
}
