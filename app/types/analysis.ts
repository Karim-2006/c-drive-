import type { ISODateString, SportId } from './user'

export type AnalysisStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'demo'

export type ProcessingStageId =
  | 'preparing'
  | 'player-detection'
  | 'keypoints'
  | 'tracking'
  | 'phases'
  | 'metrics'
  | 'feedback'

export interface ProcessingStage {
  id: ProcessingStageId
  label: string
  description: string
  /** Relative weight when estimating progress from the API job. */
  weight: number
}

export type QualityIssueId =
  | 'good'
  | 'poor-lighting'
  | 'blurry'
  | 'wrong-angle'
  | 'cropped-body'
  | 'shaky'
  | 'low-resolution'
  | 'too-short'

export interface QualityCheckResult {
  id: QualityIssueId
  severity: 'pass' | 'warning' | 'fail' | 'pending'
  title: string
  detail: string
  /** Engine-provided confidence 0-100. Undefined while simulated. */
  score?: number
}

export interface MetricResult {
  id: string
  label: string
  value: number
  unit: string
  /** Score 0-100 relative to the sport benchmark. */
  score: number
  benchmark?: number
  direction: 'higher' | 'lower' | 'range'
  confidence: number
  delta?: number
  note?: string
}

export interface JointAngleResult {
  jointId: string
  label: string
  angle: number
  unit: 'deg'
  normalRange: [number, number]
  phase: string
  confidence: number
  status: 'good' | 'tight' | 'wide'
}

export type PhaseKey = 'ready' | 'preparation' | 'backswing' | 'contact' | 'follow-through' | 'recovery'

export interface StrokePhase {
  key: PhaseKey
  label: string
  startMs: number
  endMs: number
  /** 0-100 quality rating for this phase. */
  score: number
  note: string
  /** Frames the engine flagged for review. */
  flaggedFrames: number[]
}

export interface AnalysisFinding {
  id: string
  type: 'strength' | 'weakness' | 'recommendation'
  title: string
  detail: string
  impact: 'low' | 'medium' | 'high'
  metricId?: string
  confidence: number
}

export interface PoseFrame {
  /** Frame timestamp in ms. */
  t: number
  /** Normalised (0-1) joints for the demo overlay. */
  joints: Record<string, [number, number]>
}

export interface AnalysisReport {
  id: string
  userId: string
  sport: SportId
  strokeId: string
  strokeName: string
  status: AnalysisStatus
  createdAt: ISODateString
  durationMs: number
  videoUrl: string | null
  thumbnailUrl: string | null
  fileName: string
  fileSizeBytes: number
  overallScore: number
  scoreDelta: number
  /** Global confidence for the whole report, 0-100. */
  confidence: number
  summary: string
  metrics: MetricResult[]
  jointAngles: JointAngleResult[]
  phases: StrokePhase[]
  findings: AnalysisFinding[]
  /** True whenever any value originates from fixtures rather than the engine. */
  isDemo: boolean
  engineVersion?: string
  notes?: string
  poseFrames?: PoseFrame[]
}

export interface AnalysisSummary {
  id: string
  sport: SportId
  strokeId: string
  strokeName: string
  status: AnalysisStatus
  createdAt: ISODateString
  overallScore: number | null
  scoreDelta: number | null
  thumbnailUrl: string | null
  isDemo: boolean
}

export interface AnalysisJob {
  id: string
  status: AnalysisStatus
  stage: ProcessingStageId
  progress: number
  startedAt: ISODateString
  estimatedRemainingMs?: number
}

export interface VideoDraft {
  fileName: string
  fileSizeBytes: number
  durationMs: number
  objectUrl: string | null
  source: 'upload' | 'record'
  capturedAt: ISODateString
  width: number
  height: number
  fps: number
}

export interface ProgressPoint {
  label: string
  score: number
  sessions: number
}

export interface ProgressSeries {
  id: string
  label: string
  color: string
  points: ProgressPoint[]
}

export interface ProgressOverview {
  range: '7d' | '1m' | '3m' | '1y'
  series: ProgressSeries[]
  personalBests: { id: string; label: string; value: string; achievedAt: ISODateString }[]
  completionRate: number
  totalSessions: number
}
