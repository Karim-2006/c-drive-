import type { LeaderboardEntry, LeaderboardFilters, PublicPlayerProfile, SportId } from '~/types'
import { daysAgo } from '~/utils/date'

/**
 * DEMONSTRATION LEADERBOARD.
 * No competitive ranking is live yet. Entries are explicitly marked `demo`
 * and the UI never presents them as verified standings.
 */

interface Seed {
  username: string
  displayName: string
  country: string
  countryCode: string
  sport: SportId
  position: string
  level: string
  score: number
  verification: LeaderboardEntry['verification']
  trend: LeaderboardEntry['trend']
  analyses: number
  badges: LeaderboardEntry['badges']
  bio: string
}

const seeds: Seed[] = [
  {
    username: 'maria.garcia',
    displayName: 'Maria Garcia',
    country: 'Spain',
    countryCode: 'ES',
    sport: 'tennis',
    position: 'Baseline',
    level: 'Advanced',
    score: 97.8,
    verification: 'demo',
    trend: 'up',
    analyses: 68,
    badges: [
      { id: 'trophy', label: 'Top 10', icon: 'trophy' },
      { id: 'flame', label: '12-week streak', icon: 'flame' }
    ],
    bio: 'Competitive tennis player focused on a heavier forehand and first-serve percentage.'
  },
  {
    username: 'david.kim',
    displayName: 'David Kim',
    country: 'South Korea',
    countryCode: 'KR',
    sport: 'tennis',
    position: 'Serve & volley',
    level: 'Advanced',
    score: 96.9,
    verification: 'demo',
    trend: 'flat',
    analyses: 51,
    badges: [{ id: 'zap', label: 'Fastest serve', icon: 'zap' }],
    bio: 'Serve-and-volley player using Rally Coach to tighten net approach timing.'
  },
  {
    username: 'sarah.wilson',
    displayName: 'Sarah Wilson',
    country: 'United Kingdom',
    countryCode: 'GB',
    sport: 'tennis',
    position: 'All-court',
    level: 'Intermediate',
    score: 96.7,
    verification: 'demo',
    trend: 'up',
    analyses: 44,
    badges: [{ id: 'target', label: 'Most consistent', icon: 'target' }],
    bio: 'Returning to competition after injury, rebuilding footwork and consistency.'
  },
  {
    username: 'james.taylor',
    displayName: 'James Taylor',
    country: 'United States',
    countryCode: 'US',
    sport: 'tennis',
    position: 'Baseline',
    level: 'Advanced',
    score: 94.3,
    verification: 'demo',
    trend: 'down',
    analyses: 39,
    badges: [{ id: 'medal', label: '10 analyses', icon: 'medal' }],
    bio: 'College-level tennis player working on backhand consistency.'
  },
  {
    username: 'yuki.tanaka',
    displayName: 'Yuki Tanaka',
    country: 'Japan',
    countryCode: 'JP',
    sport: 'badminton',
    position: 'Front court',
    level: 'Advanced',
    score: 95.1,
    verification: 'demo',
    trend: 'up',
    analyses: 57,
    badges: [{ id: 'trophy', label: 'Top 10', icon: 'trophy' }],
    bio: 'Doubles specialist focusing on net interception speed.'
  },
  {
    username: 'ravi.sharma',
    displayName: 'Ravi Sharma',
    country: 'India',
    countryCode: 'IN',
    sport: 'badminton',
    position: 'Attacker',
    level: 'Intermediate',
    score: 91.4,
    verification: 'demo',
    trend: 'up',
    analyses: 33,
    badges: [{ id: 'flame', label: '6-week streak', icon: 'flame' }],
    bio: 'Smash-focused singles player improving shoulder rotation.'
  },
  {
    username: 'lucas.meyer',
    displayName: 'Lucas Meyer',
    country: 'Germany',
    countryCode: 'DE',
    sport: 'table-tennis',
    position: 'Looper',
    level: 'Advanced',
    score: 93.6,
    verification: 'demo',
    trend: 'flat',
    analyses: 46,
    badges: [{ id: 'target', label: 'Spin leader', icon: 'target' }],
    bio: 'Table tennis looper tracking wrist acceleration across sessions.'
  },
  {
    username: 'mei.lin',
    displayName: 'Mei Lin',
    country: 'China',
    countryCode: 'CN',
    sport: 'table-tennis',
    position: 'Close-table attacker',
    level: 'Professional',
    score: 98.4,
    verification: 'demo',
    trend: 'up',
    analyses: 102,
    badges: [
      { id: 'trophy', label: 'Top 10', icon: 'trophy' },
      { id: 'zap', label: 'Fastest hands', icon: 'zap' }
    ],
    bio: 'Professional table tennis player using frame-by-frame review.'
  },
  {
    username: 'ana.silva',
    displayName: 'Ana Silva',
    country: 'Brazil',
    countryCode: 'BR',
    sport: 'pickleball',
    position: 'Dinker',
    level: 'Intermediate',
    score: 89.9,
    verification: 'demo',
    trend: 'up',
    analyses: 27,
    badges: [{ id: 'medal', label: 'Rising', icon: 'medal' }],
    bio: 'Pickleball player developing patience at the kitchen line.'
  },
  {
    username: 'omar.aziz',
    displayName: 'Omar Aziz',
    country: 'United Arab Emirates',
    countryCode: 'AE',
    sport: 'pickleball',
    position: 'All-court',
    level: 'Advanced',
    score: 88.2,
    verification: 'demo',
    trend: 'down',
    analyses: 21,
    badges: [],
    bio: 'All-court pickleball player working on third-shot drops.'
  },
  {
    username: 'chloe.dubois',
    displayName: 'Chloé Dubois',
    country: 'France',
    countryCode: 'FR',
    sport: 'squash',
    position: 'Shot maker',
    level: 'Advanced',
    score: 92.7,
    verification: 'demo',
    trend: 'up',
    analyses: 38,
    badges: [{ id: 'target', label: 'Consistency', icon: 'target' }],
    bio: 'Squash shot maker focused on T-position recovery speed.'
  },
  {
    username: 'liam.oconnor',
    displayName: 'Liam O’Connor',
    country: 'Ireland',
    countryCode: 'IE',
    sport: 'squash',
    position: 'Retriever',
    level: 'Intermediate',
    score: 86.5,
    verification: 'demo',
    trend: 'flat',
    analyses: 17,
    badges: [{ id: 'flame', label: 'Streak', icon: 'flame' }],
    bio: 'Court coverage and lunge depth are the current focus.'
  }
]

export function buildLeaderboard(filters: LeaderboardFilters): LeaderboardEntry[] {
  const filtered = seeds
    .filter((seed) => seed.sport === filters.sport)
    .filter((seed) => filters.skillLevel === 'all' || seed.level === filters.skillLevel)
    .filter((seed) => filters.position === 'all' || seed.position === filters.position)

  const sorted = [...filtered].sort((a, b) => b.score - a.score)

  return sorted.map((seed, index) => ({
    rank: index + 1,
    playerId: `player-${seed.username.replace(/[^a-z0-9]+/gi, '-')}`,
    username: seed.username,
    displayName: seed.displayName,
    avatarUrl: null,
    countryCode: seed.countryCode,
    countryName: seed.country,
    sport: seed.sport,
    position: seed.position,
    skillLevel: seed.level,
    score: seed.score,
    verification: seed.verification,
    badges: seed.badges,
    analysesCount: seed.analyses,
    trend: seed.trend,
    lastActive: daysAgo((index % 5) + 1)
  }))
}

export function getDemoPlayer(username: string): PublicPlayerProfile | null {
  const seed = seeds.find((item) => item.username === username)
  if (!seed) return null
  return {
    id: `player-${seed.username.replace(/[^a-z0-9]+/gi, '-')}`,
    username: seed.username,
    displayName: seed.displayName,
    avatarUrl: null,
    bio: seed.bio,
    countryName: seed.country,
    countryCode: seed.countryCode,
    sports: [seed.sport],
    position: seed.position,
    skillLevel: seed.level,
    rank: seeds.filter((s) => s.sport === seed.sport).sort((a, b) => b.score - a.score).indexOf(seed) + 1,
    performanceScore: seed.score,
    analysesCount: seed.analyses,
    verification: seed.verification,
    badges: seed.badges,
    joinedAt: daysAgo(180 + seeds.indexOf(seed) * 12),
    streak: 3 + (seeds.indexOf(seed) % 9),
    isDemo: true
  }
}

export const leaderboardSkillLevels = ['all', 'Beginner', 'Intermediate', 'Advanced', 'Professional']
export const leaderboardPositions = ['all', 'Baseline', 'Serve & volley', 'All-court', 'Front court', 'Attacker', 'Looper', 'Dinker']
