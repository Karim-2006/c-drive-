import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { CoachMessage } from '~/types'
import { coachSuggestions, coachUnavailableNotice, demoConversation } from '~/data/demo/coach'

/**
 * AI Coach facade. `availability` stays 'unavailable' until the coaching API is
 * configured — the UI shows that state instead of inventing model output.
 */
export const useCoachStore = defineStore('coach', () => {
  const runtime = useRuntimeConfig()
  const apiConfigured = Boolean(runtime.public.apiBaseUrl)
  const availability = ref<'unavailable' | 'ready'>(apiConfigured ? 'ready' : 'unavailable')
  const messages = ref<CoachMessage[]>([...demoConversation])
  const status = ref<'idle' | 'sending' | 'error'>('idle')
  const notice = coachUnavailableNotice
  const suggestions = coachSuggestions

  const hasMessages = computed(() => messages.value.length > 0)

  function send(text: string) {
    const content = text.trim()
    if (!content) return
    const userMessage: CoachMessage = {
      id: `m-${Date.now().toString(36)}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
      isDemo: availability.value === 'unavailable'
    }
    messages.value = [...messages.value, userMessage]

    if (availability.value === 'unavailable') {
      status.value = 'sending'
      // No network call is made — this placeholder keeps the conversation honest.
      setTimeout(() => {
        messages.value = [
          ...messages.value,
          {
            id: `m-${Date.now().toString(36)}-a`,
            role: 'assistant',
            content:
              'AI coaching is not connected yet, so I can’t analyze this question. Once the coaching API is live, replies will be grounded in your saved reports. In the meantime, open your latest analysis report for the metric and phase detail.',
            createdAt: new Date().toISOString(),
            isDemo: true,
            error: true
          }
        ]
        status.value = 'idle'
      }, 700)
    }
  }

  function clear() {
    messages.value = []
  }

  function restorePreview() {
    messages.value = [...demoConversation]
  }

  return { availability, messages, status, notice, suggestions, hasMessages, send, clear, restorePreview }
})
