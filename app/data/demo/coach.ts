import type { CoachMessage, CoachSuggestion } from '~/types'
import { daysAgo } from '~/utils/date'

export const coachSuggestions: CoachSuggestion[] = [
  { id: 's1', label: 'How can I improve my forehand?', prompt: 'How can I improve my forehand?' },
  { id: 's2', label: 'Why is my body positioning incorrect?', prompt: 'Why is my body positioning incorrect?' },
  { id: 's3', label: 'How can I improve my recovery time?', prompt: 'How can I improve my recovery time?' },
  { id: 's4', label: 'Create a weekly training routine', prompt: 'Create a weekly training routine.' },
  { id: 's5', label: 'Explain my latest analysis', prompt: 'Explain my latest analysis.' }
]

/**
 * Preview conversation shown while the coaching API is disconnected.
 * Every message is flagged `isDemo` so it is never mistaken for AI output.
 */
export const demoConversation: CoachMessage[] = [
  {
    id: 'c1',
    role: 'user',
    content: 'How can I improve my forehand?',
    createdAt: daysAgo(0, 8),
    isDemo: true
  },
  {
    id: 'c2',
    role: 'assistant',
    content:
      'Preview response (not AI): In your demonstration report the contact point and lower-body loading scored well. The clearest gains are an earlier racket drop in the backswing and a faster reset after contact. A sensible sequence is shadow swings at 50% speed, then a wall drill keeping contact in front of the lead hip, then a re-test clip with the same side-angle setup.',
    createdAt: daysAgo(0, 8),
    isDemo: true
  }
]

export const coachUnavailableNotice =
  'AI coaching is not connected yet. Replies below are static previews so you can review the interface — no coaching model is running.'
