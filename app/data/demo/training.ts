import type { TrainingPlan } from '~/types'

export const demoTrainingPlan: TrainingPlan = {
  id: 'plan-week-24',
  weekLabel: 'This week',
  goal: 'Earlier racket drop + faster recovery',
  isDemo: true,
  drills: [
    {
      id: 'd1',
      title: 'Shadow swing ladder',
      focus: 'Backswing timing',
      durationMinutes: 12,
      intensity: 'low',
      description: '3 × 10 shadow forehands at 50% speed focusing on the racket drop starting before the front foot lands.',
      completed: true
    },
    {
      id: 'd2',
      title: 'Split-step reset circuit',
      focus: 'Recovery',
      durationMinutes: 15,
      intensity: 'high',
      description: 'Lateral shuffle patterns with an audible split step on every direction change.',
      completed: true
    },
    {
      id: 'd3',
      title: 'Contact-point wall drill',
      focus: 'Contact consistency',
      durationMinutes: 10,
      intensity: 'medium',
      description: 'Wall rally keeping every contact in front of the lead hip.',
      completed: true
    },
    {
      id: 'd4',
      title: 'Serve toss repeatability',
      focus: 'Serve',
      durationMinutes: 8,
      intensity: 'low',
      description: '20 tosses landing within a 30 cm target zone behind the baseline.',
      completed: false
    },
    {
      id: 'd5',
      title: 'Record a re-test clip',
      focus: 'Measurement',
      durationMinutes: 5,
      intensity: 'low',
      description: 'Capture 5 forehands with the same side-angle setup to compare against this week’s baseline.',
      completed: false
    }
  ]
}

export const demoTargets = [
  { id: 't1', label: 'Sessions this week', current: 3, target: 4, unit: 'sessions' },
  { id: 't2', label: 'Minutes trained', current: 96, target: 120, unit: 'min' },
  { id: 't3', label: 'Analyses', current: 2, target: 3, unit: 'clips' }
]
