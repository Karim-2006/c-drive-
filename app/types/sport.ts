import type { SportId } from './user'

export type SportIconKey = 'tennis' | 'badminton' | 'table-tennis' | 'pickleball' | 'squash'

/** A stroke (technique) that can be analyzed for a given sport. */
export interface StrokeDefinition {
  id: string
  name: string
  /** Short helper copy shown on selection cards. */
  description: string
  /** Phases of this stroke, in chronological order. Configurable per sport. */
  phases: string[]
  /** Camera angle best suited to capturing this stroke. */
  recommendedAngle: 'side' | 'rear-quarter' | 'front'
}

export interface CaptureGuidance {
  angles: {
    id: 'side' | 'rear-quarter' | 'front'
    label: string
    description: string
    /** Pose hint coordinates (0-1 of the frame) used by the framing overlay. */
    hint: string
  }[]
  fps: number
  distanceMetres: [number, number]
  heightHint: string
  lighting: string
  shutter: string
  tips: string[]
}

export interface MetricDefinition {
  id: string
  label: string
  unit: string
  /** Higher is better, lower is better, or target-range based. */
  direction: 'higher' | 'lower' | 'range'
  target?: [number, number]
  description: string
}

export interface JointDefinition {
  id: string
  label: string
  /** Normal animation range in degrees (used for visualisations only). */
  normalRange: [number, number]
}

export interface SportConfig {
  id: SportId
  name: string
  shortName: string
  icon: SportIconKey
  tagline: string
  description: string
  /** Available strokes / techniques. */
  strokes: StrokeDefinition[]
  /** Default analysis phases, overridable per stroke. */
  phases: string[]
  joints: JointDefinition[]
  metrics: MetricDefinition[]
  capture: CaptureGuidance
  /** Display order in pickers. */
  order: number
  accent: string
  active: boolean
}
