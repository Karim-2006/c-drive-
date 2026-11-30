import type {
  AnalysisFinding,
  AnalysisReport,
  AnalysisSummary,
  JointAngleResult,
  MetricResult,
  PoseFrame,
  SportId,
  StrokePhase
} from '~/types'
import { getSport, getStroke } from '~/config/sports'
import { daysAgo, daysFromNow } from '~/utils/date'

/**
 * DEMONSTRATION FIXTURES.
 * These values do not come from a real analysis engine. `isDemo` is true on every
 * record and the UI surfaces a "demonstration data" label wherever they appear.
 */

export const DEMO_ENGINE_LABEL = 'demo-fixture-v0.1'

const PHASE_KEYS: StrokePhase['key'][] = [
  'ready',
  'preparation',
  'backswing',
  'contact',
  'follow-through',
  'recovery'
]

function buildPhases(sportId: SportId, strokeId: string, durationMs: number, seed: number): StrokePhase[] {
  const sport = getSport(sportId)!
  const labels = getStroke(sportId, strokeId)?.phases ?? sport.phases
  const slice = durationMs / labels.length
  return labels.map((label, index) => {
    const startMs = Math.round(index * slice)
    const endMs = Math.round(startMs + slice * 0.92)
    const score = 58 + ((seed * 7 + index * 11) % 38)
    return {
      key: PHASE_KEYS[index] ?? 'contact',
      label,
      startMs,
      endMs,
      score,
      note:
        index === 2
          ? 'Racket drop is slightly late, shortening the acceleration window.'
          : index === 3
            ? 'Contact point is in front of the body — a reliable strike zone.'
            : index === 5
              ? 'Recovery takes longer than the 1.2 s target before the next shot.'
              : 'Phase timing is within the expected window for this level.',
      flaggedFrames: index === 2 ? [Math.round((startMs + 120) / 16.67) + 1] : []
    }
  })
}

function buildMetrics(sportId: SportId, base: number): MetricResult[] {
  const sport = getSport(sportId)!
  return sport.metrics.map((metric, index) => {
    const target = metric.target
    const value =
      metric.unit === 'deg'
        ? (target ? (target[0] + target[1]) / 2 : 90) + (index % 3) * 2 - 3
        : metric.unit === 'cm'
          ? (target ? (target[0] + target[1]) / 2 : 80) + (index % 4) * 3
          : metric.unit === 's'
            ? Number((0.9 + index * 0.18).toFixed(2))
            : metric.unit === 'ms'
              ? 60 + index * 14
              : 40 + index * 9 + (base % 12)
    const score = Math.min(97, Math.round(62 + ((base + index * 13) % 32)))
    return {
      id: metric.id,
      label: metric.label,
      value: Number(value.toFixed(metric.unit === 's' ? 2 : 1)),
      unit: metric.unit,
      score,
      benchmark: metric.target ? Math.round((metric.target[0] + metric.target[1]) / 2) : undefined,
      direction: metric.direction,
      confidence: 68 + ((base + index * 5) % 24),
      delta: score > 70 ? 3 + (index % 5) : -2 + (index % 3),
      note: metric.description
    }
  })
}

function buildJointAngles(sportId: SportId, seed: number): JointAngleResult[] {
  const sport = getSport(sportId)!
  return sport.joints.map((joint, index) => {
    const [min, max] = joint.normalRange
    const angle = min + ((seed * 5 + index * 17) % (max - min))
    const status: JointAngleResult['status'] =
      angle < min + 5 ? 'tight' : angle > max - 5 ? 'wide' : 'good'
    return {
      jointId: joint.id,
      label: joint.label,
      angle: Math.round(angle),
      unit: 'deg',
      normalRange: joint.normalRange,
      phase: index % 2 === 0 ? 'Contact' : 'Backswing',
      confidence: 72 + ((seed + index * 3) % 22),
      status
    }
  })
}

function buildFindings(sportId: SportId, strokeName: string, base: number): AnalysisFinding[] {
  const sport = getSport(sportId)!
  const firstMetric = sport.metrics[0]
  const themeLower = sport.metrics.find((m) => m.direction === 'lower') ?? sport.metrics[1]
  const findings: AnalysisFinding[] = [
    {
      id: 'f-strength-1',
      type: 'strength',
      title: `Strong ${strokeName.toLowerCase()} contact point`,
      detail:
        'Contact is consistently made in front of the body with a stable wrist, which keeps the strike zone repeatable.',
      impact: 'high',
      confidence: 84,
      metricId: firstMetric.id
    },
    {
      id: 'f-strength-2',
      type: 'strength',
      title: 'Good lower-body loading',
      detail: 'Knee and hip angles load early, allowing the kinetic chain to transfer energy upward into the swing.',
      impact: 'medium',
      confidence: 79
    },
    {
      id: 'f-weak-1',
      type: 'weakness',
      title: `${themeLower.label} outside target range`,
      detail: `${themeLower.label} is outside the recommended band for this stroke. That reduces margin for error under pressure.`,
      impact: 'high',
      confidence: 76,
      metricId: themeLower.id
    },
    {
      id: 'f-weak-2',
      type: 'weakness',
      title: 'Late racket drop in the backswing',
      detail: 'The racket drop happens later than the ideal window, shortening the acceleration phase before contact.',
      impact: 'medium',
      confidence: 71
    },
    {
      id: 'f-rec-1',
      type: 'recommendation',
      title: 'Rehearse a slower shadow swing with an earlier racket drop',
      detail:
        '3 sets of 10 shadow swings at 50% speed, focusing on starting the racket drop before the front foot lands.',
      impact: 'high',
      confidence: 74
    },
    {
      id: 'f-rec-2',
      type: 'recommendation',
      title: 'Add a split-step reset drill',
      detail: 'Two-court lateral shuffle with an audible split step to shorten recovery time between strokes.',
      impact: 'medium',
      confidence: 69
    },
    {
      id: 'f-rec-3',
      type: 'recommendation',
      title: `Re-test in 7 days with the same ${sport.name.toLowerCase()} camera angle`,
      detail: 'Keeping capture conditions identical makes the comparison between sessions meaningful.',
      impact: 'low',
      confidence: 66
    }
  ]
  return findings.slice(0, 5 + (base % 2))
}

/** Normalised pose skeleton keyframes for the overlay demo. */
export function buildPoseFrames(seed = 1): PoseFrame[] {
  const frames = 7
  return Array.from({ length: frames }, (_, index) => {
    const t = index / (frames - 1)
    const swing = Math.sin(t * Math.PI) * 0.18
    const shift = Math.cos(t * Math.PI) * 0.04
    return {
      t,
      joints: {
        head: [0.5 + shift * 0.6, 0.14],
        neck: [0.5 + shift * 0.5, 0.2],
        shoulder_l: [0.44 + shift * 0.4, 0.22],
        shoulder_r: [0.56 + shift * 0.4, 0.22],
        elbow_l: [0.38 + shift * 0.3 - swing * 0.1, 0.33],
        elbow_r: [0.63 + shift * 0.3 + swing * 0.35, 0.3],
        wrist_l: [0.4 + shift * 0.2 - swing * 0.15, 0.43],
        wrist_r: [0.68 + swing * 0.55 + shift * 0.2, 0.34 - swing * 0.3],
        racket: [0.76 + swing * 0.6, 0.24 - swing * 0.35],
        hip_l: [0.46 + shift * 0.3, 0.5],
        hip_r: [0.54 + shift * 0.3, 0.5],
        knee_l: [0.43 + shift * 0.2, 0.68],
        knee_r: [0.57 - swing * 0.06, 0.69],
        ankle_l: [0.4, 0.87],
        ankle_r: [0.61 - swing * 0.05, 0.88]
      }
    }
  })
}

interface ReportInput {
  id: string
  sport: SportId
  strokeId: string
  createdAt: string
  durationMs: number
  overallScore: number
  scoreDelta: number
  seed: number
  notes?: string
  fileName?: string
}

const RACKET_SKELETONS = ['shoulder_l', 'shoulder_r', 'elbow_r', 'wrist_r', 'racket'] as const

export function makeReport(input: ReportInput): AnalysisReport {
  const sport = getSport(input.sport)!
  const stroke = getStroke(input.sport, input.strokeId)
  const strokeName = stroke?.name ?? 'Stroke'
  return {
    id: input.id,
    userId: 'user-demo-alex',
    sport: input.sport,
    strokeId: input.strokeId,
    strokeName,
    status: 'demo',
    createdAt: input.createdAt,
    durationMs: input.durationMs,
    videoUrl: null,
    thumbnailUrl: `/images/analysis-${input.sport}.jpg`,
    fileName: input.fileName ?? `${input.sport}-${input.strokeId}-session.mp4`,
    fileSizeBytes: 18_400_000 + input.seed * 1_240_000,
    overallScore: input.overallScore,
    scoreDelta: input.scoreDelta,
    confidence: 74 + (input.seed % 12),
    summary:
      `Demonstration report for a ${strokeName.toLowerCase()} captured from the ${
        stroke?.recommendedAngle ?? 'side'
      } angle. Timing and contact are the strongest areas; recovery and ${sport.metrics[1]?.label.toLowerCase() ?? 'rotation'} offer the clearest gains.`,
    metrics: buildMetrics(input.sport, input.seed),
    jointAngles: buildJointAngles(input.sport, input.seed),
    phases: buildPhases(input.sport, input.strokeId, input.durationMs, input.seed),
    findings: buildFindings(input.sport, strokeName, input.seed),
    isDemo: true,
    engineVersion: DEMO_ENGINE_LABEL,
    notes: input.notes,
    poseFrames: buildPoseFrames(input.seed)
  }
}

export const demoReports: AnalysisReport[] = [
  makeReport({
    id: 'an-tennis-forehand-01',
    sport: 'tennis',
    strokeId: 'forehand',
    createdAt: daysAgo(2, 18),
    durationMs: 7800,
    overallScore: 87,
    scoreDelta: 12,
    seed: 3,
    notes: 'Baseline forehand drill, 5 reps. Tripod at 5 m, side angle.'
  }),
  makeReport({
    id: 'an-badminton-smash-01',
    sport: 'badminton',
    strokeId: 'smash',
    createdAt: daysAgo(5, 20),
    durationMs: 6400,
    overallScore: 81,
    scoreDelta: 4,
    seed: 7,
    notes: 'Jump smash practice. Rear-quarter camera at 6 m.'
  }),
  makeReport({
    id: 'an-tabletennis-loop-01',
    sport: 'table-tennis',
    strokeId: 'topspin-loop',
    createdAt: daysAgo(9, 19),
    durationMs: 5200,
    overallScore: 76,
    scoreDelta: -2,
    seed: 11
  }),
  makeReport({
    id: 'an-tennis-serve-01',
    sport: 'tennis',
    strokeId: 'serve',
    createdAt: daysAgo(16, 17),
    durationMs: 9100,
    overallScore: 84,
    scoreDelta: 9,
    seed: 5
  })
]

export const olderAnalysisSummaries: AnalysisSummary[] = [
  {
    id: 'an-tennis-backhand-01',
    sport: 'tennis',
    strokeId: 'backhand',
    strokeName: 'Backhand',
    status: 'demo',
    createdAt: daysAgo(21, 18),
    overallScore: 78,
    scoreDelta: 3,
    thumbnailUrl: '/images/analysis-tennis.jpg',
    isDemo: true
  },
  {
    id: 'an-pickleball-dink-01',
    sport: 'pickleball',
    strokeId: 'dink',
    strokeName: 'Dink',
    status: 'demo',
    createdAt: daysAgo(28, 11),
    overallScore: 72,
    scoreDelta: null,
    thumbnailUrl: '/images/analysis-pickleball.jpg',
    isDemo: true
  },
  {
    id: 'an-squash-drive-01',
    sport: 'squash',
    strokeId: 'forehand-drive',
    strokeName: 'Forehand drive',
    status: 'demo',
    createdAt: daysAgo(34, 20),
    overallScore: 69,
    scoreDelta: -4,
    thumbnailUrl: '/images/analysis-squash.jpg',
    isDemo: true
  }
]

export function toSummary(report: AnalysisReport): AnalysisSummary {
  return {
    id: report.id,
    sport: report.sport,
    strokeId: report.strokeId,
    strokeName: report.strokeName,
    status: report.status,
    createdAt: report.createdAt,
    overallScore: report.overallScore,
    scoreDelta: report.scoreDelta,
    thumbnailUrl: report.thumbnailUrl,
    isDemo: report.isDemo
  }
}

export const demoSummaries: AnalysisSummary[] = [...demoReports.map(toSummary), ...olderAnalysisSummaries]

/** Creates a demonstration report for a freshly submitted draft (pipeline preview). */
export function createDemoReportForDraft(input: {
  id: string
  sport: SportId
  strokeId: string
  notes?: string
  fileName?: string
  durationMs?: number
}): AnalysisReport {
  const seed = (input.id.length + input.strokeId.length) % 17
  const score = 74 + (seed % 18)
  return makeReport({
    id: input.id,
    sport: input.sport,
    strokeId: input.strokeId,
    createdAt: new Date().toISOString(),
    durationMs: input.durationMs ?? 7400,
    overallScore: score,
    scoreDelta: 4 + (seed % 6),
    seed,
    notes: input.notes,
    fileName: input.fileName
  })
}

export function getDemoReport(id: string): AnalysisReport | null {
  return demoReports.find((report) => report.id === id) ?? null
}

export const DEMO_REPORT_IDS = demoReports.map((report) => report.id)

/** The next analysis credit reset date, used by the demo subscription fixture. */
export const demoRenewalISO = daysFromNow(12, 10)
