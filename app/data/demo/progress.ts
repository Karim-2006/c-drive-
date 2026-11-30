import type { ProgressOverview, ProgressPoint, ProgressSeries, SportId } from '~/types'
import { daysAgo } from '~/utils/date'

/** DEMONSTRATION FIXTURES — not engine output. */

const RANGE_POINTS: Record<ProgressOverview['range'], string[]> = {
  '7d': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  '1m': ['W1', 'W2', 'W3', 'W4'],
  '3m': ['Jan', 'Feb', 'Mar'],
  '1y': ['Q1', 'Q2', 'Q3', 'Q4']
}

const RANGE_BASE: Record<ProgressOverview['range'], number> = {
  '7d': 70,
  '1m': 64,
  '3m': 58,
  '1y': 49
}

function series(id: string, label: string, color: string, base: number, points: string[], slope: number): ProgressSeries {
  const data: ProgressPoint[] = points.map((pointLabel, index) => ({
    label: pointLabel,
    score: Math.round(base + slope * index + Math.sin(index * 1.4) * 6),
    sessions: 1 + ((index * 3) % 4)
  }))
  return { id, label, color, points: data }
}

export function buildProgressOverview(range: ProgressOverview['range'], sportId: SportId): ProgressOverview {
  const points = RANGE_POINTS[range]
  const base = RANGE_BASE[range] + (sportId === 'tennis' ? 4 : 0)
  return {
    range,
    series: [
      series('overall', 'Overall score', '#D4FF54', base, points, 2.2),
      series('technique', 'Technique', '#7CE7FF', base - 6, points, 3.1),
      series('consistency', 'Consistency', '#B79CFF', base - 12, points, 2.4)
    ],
    personalBests: [
      { id: 'pb-score', label: 'Highest performance score', value: '92 / 100', achievedAt: daysAgo(2) },
      { id: 'pb-speed', label: 'Fastest racket head speed', value: '128 km/h', achievedAt: daysAgo(16) },
      { id: 'pb-streak', label: 'Longest training streak', value: '11 days', achievedAt: daysAgo(38) },
      { id: 'pb-sessions', label: 'Most analyses in a week', value: '6 sessions', achievedAt: daysAgo(9) }
    ],
    completionRate: range === '7d' ? 86 : range === '1m' ? 74 : range === '3m' ? 68 : 61,
    totalSessions: range === '7d' ? 7 : range === '1m' ? 18 : range === '3m' ? 42 : 128
  }
}

export interface StrokeMetricRow {
  id: string
  label: string
  current: string
  previous: string
  delta: number
  trend: 'up' | 'down' | 'flat'
}

export const demoStrokeMetrics: StrokeMetricRow[] = [
  { id: 'racket-speed', label: 'Racket head speed', current: '118 km/h', previous: '109 km/h', delta: 8.2, trend: 'up' },
  { id: 'contact-height', label: 'Contact height', current: '94 cm', previous: '91 cm', delta: 3.3, trend: 'up' },
  { id: 'hip-rotation', label: 'Hip rotation', current: '41°', previous: '46°', delta: -4.1, trend: 'down' },
  { id: 'balance', label: 'Balance index', current: '82 pts', previous: '76 pts', delta: 7.9, trend: 'up' },
  { id: 'recovery', label: 'Recovery time', current: '1.6 s', previous: '1.8 s', delta: 11.1, trend: 'up' },
  { id: 'consistency', label: 'Consistency', current: '88%', previous: '88%', delta: 0, trend: 'flat' }
]

export const demoConsistency = {
  inRange: 78,
  tight: 14,
  wide: 8
}
