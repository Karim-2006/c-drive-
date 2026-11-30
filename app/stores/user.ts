import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import type { AthleteProfile, ExperienceLevel, SportId, UserPreferences, UserStats } from '~/types'
import { demoUser, defaultPreferences } from '~/data/demo/user'
import { countryByCode } from '~/config/app'
import { getSport } from '~/config/sports'

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export const useUserStore = defineStore('user', () => {
  /** Persisted after mount to avoid SSR hydration mismatches. */
  const profile = useLocalStorage<AthleteProfile>('rally-profile', clone(demoUser.profile), { initOnMounted: true })
  const preferences = useLocalStorage<UserPreferences>('rally-preferences', clone(defaultPreferences), {
    initOnMounted: true
  })
  const stats = ref<UserStats>(clone(demoUser.stats))
  const savedAt = ref<string | null>(null)

  const country = computed(() => countryByCode(profile.value.countryCode))
  const primarySport = computed(() => getSport(profile.value.primarySport))
  const sports = computed(() => profile.value.sports.map((id) => getSport(id)).filter(Boolean))
  const isOnboarded = computed(() => profile.value.onboarded)
  const displayName = computed(() => profile.value.fullName.split(' ')[0] || 'Athlete')
  const initials = computed(() =>
    profile.value.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')
  )

  function updateProfile(patch: Partial<AthleteProfile>) {
    profile.value = { ...profile.value, ...patch }
    savedAt.value = new Date().toISOString()
  }

  function toggleSport(sportId: SportId) {
    const current = new Set(profile.value.sports)
    if (current.has(sportId)) {
      if (current.size === 1) return
      current.delete(sportId)
    } else {
      current.add(sportId)
    }
    const next = Array.from(current)
    updateProfile({
      sports: next,
      primarySport: profile.value.primarySport && next.includes(profile.value.primarySport)
        ? profile.value.primarySport
        : next[0]
    })
  }

  function setPrimarySport(sportId: SportId) {
    updateProfile({
      primarySport: sportId,
      sports: Array.from(new Set([sportId, ...profile.value.sports]))
    })
  }

  function updatePreferences(patch: Partial<UserPreferences>) {
    preferences.value = { ...preferences.value, ...patch }
    savedAt.value = new Date().toISOString()
  }

  function setNotificationPreference(key: keyof UserPreferences['notifications'], value: boolean) {
    updatePreferences({
      notifications: { ...preferences.value.notifications, [key]: value }
    })
  }

  function setPrivacyPreference(key: keyof UserPreferences['privacy'], value: boolean) {
    updatePreferences({ privacy: { ...preferences.value.privacy, [key]: value } })
  }

  function applyIdentity(identity: { email: string; name?: string }) {
    updateProfile({
      email: identity.email,
      fullName: identity.name?.trim() || profile.value.fullName,
      username: profile.value.username || identity.email.split('@')[0]
    })
  }

  interface OnboardingResult {
    sports: SportId[]
    primarySport: SportId
    playingStyle: string
    experience: ExperienceLevel
    goals: string[]
    fullName: string
    username: string
    countryCode: string
    dominantHand: 'left' | 'right'
  }

  function completeOnboarding(result: OnboardingResult) {
    updateProfile({
      sports: result.sports,
      primarySport: result.primarySport,
      playingStyle: result.playingStyle,
      experience: result.experience,
      goals: result.goals,
      fullName: result.fullName,
      username: result.username,
      countryCode: result.countryCode,
      dominantHand: result.dominantHand,
      onboarded: true
    })
  }

  function updateStats(patch: Partial<UserStats>) {
    stats.value = { ...stats.value, ...patch }
  }

  const preferencesDraft = reactive({ ...defaultPreferences })
  function resetPreferencesDraft() {
    Object.assign(preferencesDraft, clone(preferences.value))
  }

  function reset() {
    profile.value = clone(demoUser.profile)
    preferences.value = clone(defaultPreferences)
    stats.value = clone(demoUser.stats)
  }

  return {
    profile,
    preferences,
    stats,
    savedAt,
    country,
    primarySport,
    sports,
    isOnboarded,
    displayName,
    initials,
    preferencesDraft,
    updateProfile,
    toggleSport,
    setPrimarySport,
    updatePreferences,
    setNotificationPreference,
    setPrivacyPreference,
    applyIdentity,
    completeOnboarding,
    updateStats,
    resetPreferencesDraft,
    reset
  }
})
