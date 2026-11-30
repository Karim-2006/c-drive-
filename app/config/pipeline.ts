import type { ProcessingStage, QualityCheckResult, QualityIssueId } from '~/types'

/** Ordered analysis pipeline stages (mirrors the future analysis job API). */
export const processingStages: ProcessingStage[] = [
  {
    id: 'preparing',
    label: 'Preparing video',
    description: 'Decoding the clip, normalising frame rate and building a frame index.',
    weight: 1
  },
  {
    id: 'player-detection',
    label: 'Detecting player',
    description: 'Locating the athlete in frame and separating them from the background.',
    weight: 1.4
  },
  {
    id: 'keypoints',
    label: 'Extracting body keypoints',
    description: 'Estimating 2D joint positions for the full body across every frame.',
    weight: 2
  },
  {
    id: 'tracking',
    label: 'Tracking movement',
    description: 'Smoothing keypoints over time and following racket and body trajectories.',
    weight: 1.6
  },
  {
    id: 'phases',
    label: 'Detecting stroke phases',
    description: 'Segmenting the stroke into ready, preparation, contact and recovery windows.',
    weight: 1.2
  },
  {
    id: 'metrics',
    label: 'Calculating metrics',
    description: 'Computing joint angles, rotation, speed and timing against sport benchmarks.',
    weight: 1.6
  },
  {
    id: 'feedback',
    label: 'Generating coaching feedback',
    description: 'Turning metric deviations into prioritised, plain-language recommendations.',
    weight: 1.2
  }
]

export const totalStageWeight = processingStages.reduce((sum, stage) => sum + stage.weight, 0)

/** Quality-check definitions returned by the (future) capture-quality engine. */
export const qualityChecks: Record<QualityIssueId, Omit<QualityCheckResult, 'id'>> = {
  good: {
    severity: 'pass',
    title: 'Capture looks good',
    detail: 'Lighting, framing and stability all pass the pre-analysis checks.'
  },
  'poor-lighting': {
    severity: 'warning',
    title: 'Poor lighting',
    detail: 'The player is under-exposed. Keypoint detection may be less reliable — re-record facing the light source if possible.'
  },
  blurry: {
    severity: 'fail',
    title: 'Motion blur detected',
    detail: 'Frames around contact are blurred. Increase shutter speed or record in brighter conditions.'
  },
  'wrong-angle': {
    severity: 'warning',
    title: 'Camera angle differs from guidance',
    detail: 'The recommended angle for this stroke shows more of the movement. Rotation metrics may be less accurate.'
  },
  'cropped-body': {
    severity: 'fail',
    title: 'Body is cropped',
    detail: 'Feet or racket leave the frame. Re-record with the full body visible for reliable metrics.'
  },
  shaky: {
    severity: 'warning',
    title: 'Camera movement detected',
    detail: 'The frame shifts during the stroke. Use a tripod or stabilise the phone.'
  },
  'low-resolution': {
    severity: 'warning',
    title: 'Low resolution',
    detail: 'The clip is below 720p. Detail around the wrist and racket may be lost.'
  },
  'too-short': {
    severity: 'fail',
    title: 'Clip too short',
    detail: 'The clip does not contain a complete stroke. Record at least one full repetition.'
  }
}

/** Quality check ids evaluated for every submitted clip. */
export const activeQualityChecks: QualityIssueId[] = [
  'good',
  'poor-lighting',
  'blurry',
  'cropped-body',
  'shaky',
  'wrong-angle',
  'low-resolution',
  'too-short'
]

export const MAX_UPLOAD_BYTES = 250 * 1024 * 1024
export const MIN_CLIP_MS = 1200
export const MAX_CLIP_MS = 60_000
