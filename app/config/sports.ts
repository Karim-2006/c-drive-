import type { JointDefinition, MetricDefinition, SportConfig, SportId, StrokeDefinition } from '~/types'

/**
 * Sport configuration blueprint.
 * Adding a new sport only requires appending a config object here — every screen
 * (analyze flow, onboarding, progress filters, reports) is data-driven from this list.
 */

const STANDARD_PHASES = [
  'Ready position',
  'Preparation',
  'Backswing',
  'Contact',
  'Follow-through',
  'Recovery'
]

const RACKET_JOINTS: JointDefinition[] = [
  { id: 'shoulder', label: 'Shoulder', normalRange: [70, 130] },
  { id: 'elbow', label: 'Elbow', normalRange: [120, 175] },
  { id: 'wrist', label: 'Wrist', normalRange: [130, 180] },
  { id: 'hip', label: 'Hip rotation', normalRange: [25, 60] },
  { id: 'knee', label: 'Knee', normalRange: [105, 150] },
  { id: 'ankle', label: 'Ankle', normalRange: [80, 115] },
  { id: 'torso', label: 'Torso rotation', normalRange: [20, 55] }
]

const stroke = (
  id: string,
  name: string,
  description: string,
  recommendedAngle: StrokeDefinition['recommendedAngle'] = 'side',
  phases: string[] = STANDARD_PHASES
): StrokeDefinition => ({ id, name, description, recommendedAngle, phases })

const metric = (
  id: string,
  label: string,
  unit: string,
  direction: MetricDefinition['direction'],
  description: string,
  target?: [number, number]
): MetricDefinition => ({ id, label, unit, direction, description, target })

export const sportsConfig: SportConfig[] = [
  {
    id: 'tennis',
    name: 'Tennis',
    shortName: 'Tennis',
    icon: 'tennis',
    tagline: 'Groundstrokes, serves and net play',
    description:
      'Analyze kinetic chain sequencing, racket-head speed and contact point consistency across the full tennis stroke library.',
    order: 1,
    accent: '#D4FF54',
    active: true,
    phases: STANDARD_PHASES,
    strokes: [
      stroke('forehand', 'Forehand', 'Topspin and flat forehands from the baseline'),
      stroke('backhand', 'Backhand', 'Single and double-handed backhands'),
      stroke('serve', 'Serve', 'Flat, slice and kick serves', 'rear-quarter'),
      stroke('volley', 'Volley', 'Net volleys and half-volleys', 'front'),
      stroke('smash', 'Smash', 'Overhead smash technique', 'rear-quarter')
    ],
    joints: RACKET_JOINTS,
    metrics: [
      metric('racket-speed', 'Racket head speed', 'km/h', 'higher', 'Peak racket head velocity through contact'),
      metric('hip-shoulder-separation', 'Hip–shoulder separation', 'deg', 'range', 'X-factor between hip and shoulder rotation', [25, 55]),
      metric('contact-height', 'Contact height', 'cm', 'range', 'Vertical position of the racket at contact', [70, 120]),
      metric('elbow-extension', 'Elbow extension', 'deg', 'range', 'Extension through the contact phase', [150, 175]),
      metric('balance-index', 'Balance index', 'pts', 'higher', 'Centre-of-mass stability through the swing'),
      metric('recovery-time', 'Recovery time', 's', 'lower', 'Time to return to a neutral ready stance')
    ],
    capture: {
      fps: 60,
      distanceMetres: [4, 6],
      shutter: '1/1000 s or faster',
      heightHint: 'Camera at hip height (≈1.0–1.2 m)',
      lighting: 'Even front lighting — avoid strong backlight through windows',
      angles: [
        {
          id: 'side',
          label: 'Side angle',
          description: 'Best for forehands, backhands and hip rotation. Camera perpendicular to the baseline.',
          hint: 'Player in side profile near the centre of the frame, feet fully visible.'
        },
        {
          id: 'rear-quarter',
          label: 'Rear-quarter angle',
          description: 'Best for serves and smashes. 45° behind the player, capturing the trophy position.',
          hint: 'Player from behind at 45°, racket arm and both feet inside the frame.'
        },
        {
          id: 'front',
          label: 'Front angle',
          description: 'Best for volleys and contact-point checks.',
          hint: 'Full body visible, player facing the camera.'
        }
      ],
      tips: [
        'Place the phone on a tripod 4–6 m from the contact zone.',
        'Frame the whole body — feet to racket tip — with headroom above.',
        'Record 3–5 repetitions so the pipeline can pick the cleanest swing.',
        'Lock exposure and focus before recording.'
      ]
    }
  },
  {
    id: 'badminton',
    name: 'Badminton',
    shortName: 'Badminton',
    icon: 'badminton',
    tagline: 'Overhead, net and smash technique',
    description:
      'Capture overhead smashes and clears with high frame-rate guidance to review wrist snap, shoulder rotation and recovery footwork.',
    order: 2,
    accent: '#7CE7FF',
    active: true,
    phases: ['Ready position', 'Split step', 'Preparation', 'Backswing', 'Contact', 'Follow-through', 'Recovery'],
    strokes: [
      stroke('overhead-clear', 'Overhead clear', 'High defensive clear to the back court', 'rear-quarter'),
      stroke('smash', 'Jump smash', 'Explosive overhead smash with a jump', 'rear-quarter'),
      stroke('drop-shot', 'Drop shot', 'Deceptive drop from an overhead position'),
      stroke('net-shot', 'Net shot', 'Tight net play and tumbling net shots', 'front'),
      stroke('serve', 'Serve', 'Low and flick serves', 'front')
    ],
    joints: RACKET_JOINTS,
    metrics: [
      metric('shuttle-contact-height', 'Shuttle contact height', 'cm', 'higher', 'Contact height at the moment of the strike'),
      metric('wrist-snap-speed', 'Wrist snap speed', 'deg/s', 'higher', 'Angular velocity of the wrist through contact'),
      metric('shoulder-rotation', 'Shoulder rotation', 'deg', 'range', 'Thoracic rotation into the overhead', [35, 70]),
      metric('scissor-kick', 'Scissor kick timing', 'ms', 'lower', 'Leg exchange timing relative to contact'),
      metric('lunge-depth', 'Lunge depth', 'cm', 'range', 'Front-court lunge reach', [60, 100]),
      metric('recovery-time', 'Recovery time', 's', 'lower', 'Time to regain base position')
    ],
    capture: {
      fps: 120,
      distanceMetres: [5, 7],
      shutter: '1/2000 s or faster',
      heightHint: 'Camera at chest height (≈1.3–1.5 m)',
      lighting: 'Bright, even hall lighting — avoid shooting into ceiling lights',
      angles: [
        {
          id: 'rear-quarter',
          label: 'Rear-quarter angle',
          description: 'Ideal for overheads — shows the racket arm path and jump timing.',
          hint: 'Player at 45° from behind, whole body plus racket visible.'
        },
        {
          id: 'side',
          label: 'Side angle',
          description: 'Best for observing lunge depth and split-step timing.',
          hint: 'Side profile with the full court-side movement in frame.'
        },
        {
          id: 'front',
          label: 'Front angle',
          description: 'Useful for net shots and serve contact checks.',
          hint: 'Player facing camera, feet and racket inside the frame.'
        }
      ],
      tips: [
        'Use the highest frame rate your phone supports (120 fps or 240 fps).',
        'Keep the shuttle in frame — track the full overhead arc.',
        'Shoot 3 smashes and 3 clears for comparison.',
        'Avoid shooting directly into ceiling lights or windows.'
      ]
    }
  },
  {
    id: 'table-tennis',
    name: 'Table Tennis',
    shortName: 'Table tennis',
    icon: 'table-tennis',
    tagline: 'Fast hands, spin and footwork',
    description:
      'High-speed capture for short, explosive movements — review bat angle, wrist acceleration and recovery between strokes.',
    order: 3,
    accent: '#FF9F6E',
    active: true,
    phases: ['Ready position', 'Preparation', 'Backswing', 'Contact', 'Follow-through', 'Recovery'],
    strokes: [
      stroke('forehand-drive', 'Forehand drive', 'Fast flat forehand drive', 'rear-quarter'),
      stroke('backhand-drive', 'Backhand drive', 'Compact backhand drive', 'rear-quarter'),
      stroke('topspin-loop', 'Topspin loop', 'Heavy topspin loop against backspin'),
      stroke('push', 'Push', 'Controlled backspin push'),
      stroke('serve', 'Serve', 'Short and long service variations', 'front')
    ],
    joints: RACKET_JOINTS,
    metrics: [
      metric('bat-angle', 'Bat angle at contact', 'deg', 'range', 'Racket face angle through contact', [20, 45]),
      metric('wrist-acceleration', 'Wrist acceleration', 'deg/s²', 'higher', 'Explosive wrist contribution to spin'),
      metric('hip-rotation', 'Hip rotation', 'deg', 'range', 'Lower-body rotation into the stroke', [15, 40]),
      metric('stance-width', 'Stance width', 'cm', 'range', 'Base width at the ready position', [50, 80]),
      metric('recovery-time', 'Recovery time', 'ms', 'lower', 'Return to neutral between strokes'),
      metric('contact-point', 'Contact point distance', 'cm', 'range', 'Distance from body at contact', [25, 45])
    ],
    capture: {
      fps: 120,
      distanceMetres: [2, 3.5],
      shutter: '1/2000 s or faster',
      heightHint: 'Camera at table height (≈0.9–1.1 m)',
      lighting: 'Even indoor lighting, no glare on the table surface',
      angles: [
        {
          id: 'rear-quarter',
          label: 'Rear-quarter angle',
          description: 'Shows bat path and hip rotation for drives.',
          hint: 'Player at 45° behind, bat and torso fully visible.'
        },
        {
          id: 'side',
          label: 'Side angle',
          description: 'Best for stance width and contact point distance.',
          hint: 'Side profile with the table edge in frame for scale.'
        },
        {
          id: 'front',
          label: 'Front angle',
          description: 'Useful for service and bat-angle checks.',
          hint: 'Full upper body and bat visible, minimal table occlusion.'
        }
      ],
      tips: [
        'Record at 120 fps minimum — the stroke lasts under 300 ms.',
        'Keep the camera within 2–3.5 m to preserve detail on the bat.',
        'Frame the torso and bat; feet can be cropped for table drills.',
        'Avoid flickering overhead lighting.'
      ]
    }
  },
  {
    id: 'pickleball',
    name: 'Pickleball',
    shortName: 'Pickleball',
    icon: 'pickleball',
    tagline: 'Kitchen control and paddle speed',
    description:
      'Review dinks, drives and volleys with positioning-aware guidance built around the non-volley zone.',
    order: 4,
    accent: '#B79CFF',
    active: true,
    phases: ['Ready position', 'Split step', 'Preparation', 'Contact', 'Follow-through', 'Recovery'],
    strokes: [
      stroke('forehand-drive', 'Forehand drive', 'Aggressive topspin drive', 'rear-quarter'),
      stroke('backhand', 'Backhand', 'Compact backhand block or drive'),
      stroke('dink', 'Dink', 'Soft game at the non-volley line', 'front'),
      stroke('volley', 'Volley', 'Quick hands at the kitchen line', 'front'),
      stroke('serve', 'Serve', 'Deep serve from behind the baseline', 'side')
    ],
    joints: RACKET_JOINTS,
    metrics: [
      metric('paddle-speed', 'Paddle speed', 'km/h', 'higher', 'Peak paddle velocity through contact'),
      metric('kitchen-position', 'Kitchen-line positioning', 'cm', 'range', 'Distance from the non-volley line', [10, 45]),
      metric('knee-bend', 'Knee bend', 'deg', 'range', 'Lower-body loading in the ready stance', [120, 150]),
      metric('split-step-timing', 'Split-step timing', 'ms', 'lower', 'Reaction delay before the split step'),
      metric('paddle-angle', 'Paddle angle', 'deg', 'range', 'Face angle for dinks and blocks', [30, 55]),
      metric('recovery-time', 'Recovery time', 's', 'lower', 'Reset speed after contact')
    ],
    capture: {
      fps: 60,
      distanceMetres: [3, 5],
      shutter: '1/1000 s or faster',
      heightHint: 'Camera at waist height (≈0.9–1.1 m)',
      lighting: 'Even daylight or court lighting, player not backlit',
      angles: [
        {
          id: 'side',
          label: 'Side angle',
          description: 'Ideal for kitchen-line positioning and split steps.',
          hint: 'Side profile showing the kitchen line and both feet.'
        },
        {
          id: 'rear-quarter',
          label: 'Rear-quarter angle',
          description: 'Best for drives and paddle speed.',
          hint: 'Player at 45° behind with paddle arm visible.'
        },
        {
          id: 'front',
          label: 'Front angle',
          description: 'Great for dinks and volleys at the net.',
          hint: 'Camera at the kitchen line, full upper body in frame.'
        }
      ],
      tips: [
        'Include the kitchen line in frame for positioning metrics.',
        'Keep the tripod outside the court to avoid interference.',
        'Record 5–8 dinks for consistency scoring.',
        'Shoot in daylight where possible.'
      ]
    }
  },
  {
    id: 'squash',
    name: 'Squash',
    shortName: 'Squash',
    icon: 'squash',
    tagline: 'Court movement and swing control',
    description:
      'Assess the T-position recovery, lunge depth and racket swing plane with court-aware analysis.',
    order: 5,
    accent: '#FFD166',
    active: true,
    phases: ['Ready position', 'Preparation', 'Backswing', 'Contact', 'Follow-through', 'Recovery'],
    strokes: [
      stroke('forehand-drive', 'Forehand drive', 'Straight forehand drive down the wall', 'side'),
      stroke('backhand-drive', 'Backhand drive', 'Classic backhand drive', 'side'),
      stroke('volley', 'Volley', 'Volley from the T position'),
      stroke('drop-shot', 'Drop shot', 'Soft drop into the front corner', 'front'),
      stroke('serve', 'Serve', 'Lob and hard serve variations', 'rear-quarter')
    ],
    joints: RACKET_JOINTS,
    metrics: [
      metric('swing-plane', 'Swing plane consistency', 'pts', 'higher', 'Repeatability of the racket path'),
      metric('t-position-recovery', 'T-position recovery', 's', 'lower', 'Time to return to the T after contact'),
      metric('lunge-depth', 'Lunge depth', 'cm', 'range', 'Depth of the front-court lunge', [70, 110]),
      metric('wrist-control', 'Wrist control', 'deg', 'range', 'Wrist stability through contact', [10, 30]),
      metric('racket-speed', 'Racket speed', 'km/h', 'higher', 'Racket head velocity at contact'),
      metric('knee-load', 'Knee load', 'deg', 'range', 'Knee flexion in the loaded stance', [110, 145])
    ],
    capture: {
      fps: 120,
      distanceMetres: [4, 6],
      shutter: '1/1500 s or faster',
      heightHint: 'Camera at waist-to-chest height (≈1.0–1.4 m)',
      lighting: 'Even court lighting — avoid backlit glass walls',
      angles: [
        {
          id: 'side',
          label: 'Side angle',
          description: 'Best for swing plane, lunge depth and wrist control.',
          hint: 'Side profile with the front wall visible for depth reference.'
        },
        {
          id: 'rear-quarter',
          label: 'Rear-quarter angle',
          description: 'Best for serves and T-position recovery.',
          hint: 'Player from behind at 45°, feet and racket inside frame.'
        },
        {
          id: 'front',
          label: 'Front angle',
          description: 'Useful for drop shots and front-court work.',
          hint: 'Camera near the front wall looking back at the player.'
        }
      ],
      tips: [
        'Keep the front wall in frame for depth calibration.',
        'Record at 120 fps to capture the wrist at contact.',
        'Shoot from outside the glass to avoid reflections.',
        'Capture full movement including the recovery to the T.'
      ]
    }
  }
]

export const sportsById = sportsConfig.reduce<Record<SportId, SportConfig>>(
  (acc, sport) => {
    acc[sport.id] = sport
    return acc
  },
  {} as Record<SportId, SportConfig>
)

export const sportIds = sportsConfig.map((sport) => sport.id)

export function getSport(id: SportId | string | null | undefined): SportConfig | null {
  if (!id) return null
  return sportsById[id as SportId] ?? null
}

export function getStroke(sportId: SportId, strokeId: string): StrokeDefinition | null {
  return getSport(sportId)?.strokes.find((item) => item.id === strokeId) ?? null
}

export function getStrokePhases(sportId: SportId, strokeId: string | null): string[] {
  const sport = getSport(sportId)
  if (!sport) return []
  if (!strokeId) return sport.phases
  return getStroke(sportId, strokeId)?.phases ?? sport.phases
}
