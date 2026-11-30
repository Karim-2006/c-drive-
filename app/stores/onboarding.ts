import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import type { ExperienceLevel, PlanId, SportId } from '~/types'
import { isUsername } from '~/utils/validation'

export interface OnboardingData {
  sports: SportId[]
  primarySport: SportId | null
  playingStyle: string | null
  experience: ExperienceLevel | null
  goals: string[]
  fullName: string
  username: string
  countryCode: string
  dominantHand: 'left' | 'right'
  heightCm: number | null
  weightKg: number | null
  planId: PlanId
}

export interface OnboardingStep {
  id: string
  title: string
  subtitle: string
}

export const onboardingSteps: OnboardingStep[] = [
  { id: 'welcome', title: 'Welcome to Rally Coach', subtitle: 'Two minutes to set up your analysis workspace.' },
  { id: 'sport', title: 'Choose your sports', subtitle: 'Pick the sports you want to analyze. You can add more later.' },
  { id: 'style', title: 'How do you play?', subtitle: 'Your playing style shapes the coaching you receive.' },
  { id: 'experience', title: 'Your experience', subtitle: 'We calibrate benchmarks to your level.' },
  { id: 'goals', title: 'What are you working on?', subtitle: 'Select everything that applies.' },
  { id: 'profile', title: 'Athlete profile', subtitle: 'This appears on your profile and reports.' },
  { id: 'plan', title: 'Choose a plan', subtitle: 'Start free — upgrade whenever you need more analyses.' }
]

const emptyData = (): OnboardingData => ({
  sports: [],
  primarySport: null,
  playingStyle: null,
  experience: null,
  goals: [],
  fullName: '',
  username: '',
  countryCode: 'IN',
  dominantHand: 'right',
  heightCm: null,
  weightKg: null,
  planId: 'free'
})

export const useOnboardingStore = defineStore('onboarding', () => {
  const stepIndex = useLocalStorage<number>('rally-onboarding-step', 0, { initOnMounted: true })
  const data = useLocalStorage<OnboardingData>('rally-onboarding-data', emptyData(), { initOnMounted: true })
  const submitted = ref(false)

  const step = computed(() => onboardingSteps[Math.min(stepIndex.value, onboardingSteps.length - 1)])
  const progress = computed(() => Math.round(((stepIndex.value + 1) / onboardingSteps.length) * 100))
  const isFirstStep = computed(() => stepIndex.value === 0)
  const isLastStep = computed(() => stepIndex.value === onboardingSteps.length - 1)
  const totalSteps = onboardingSteps.length

  function toggleSport(sportId: SportId) {
    const set = new Set(data.value.sports)
    if (set.has(sportId)) {
      set.delete(sportId)
      if (data.value.primarySport === sportId) {
        data.value.primarySport = Array.from(set)[0] ?? null
      }
    } else {
      set.add(sportId)
      if (!data.value.primarySport) data.value.primarySport = sportId
    }
    data.value.sports = Array.from(set)
  }

  function setPrimarySport(sportId: SportId) {
    data.value.primarySport = sportId
    if (!data.value.sports.includes(sportId)) data.value.sports = [...data.value.sports, sportId]
  }

  function toggleGoal(goal: string) {
    data.value.goals = data.value.goals.includes(goal)
      ? data.value.goals.filter((item) => item !== goal)
      : [...data.value.goals, goal]
  }

  const stepError = computed<string | null>(() => {
    switch (step.value.id) {
      case 'sport':
        if (!data.value.sports.length) return 'Select at least one sport.'
        if (!data.value.primarySport) return 'Choose your primary sport.'
        return null
      case 'style':
        return data.value.playingStyle ? null : 'Choose the style that fits you best.'
      case 'experience':
        return data.value.experience ? null : 'Select your experience level.'
      case 'goals':
        return data.value.goals.length ? null : 'Select at least one goal.'
      case 'profile':
        if (!data.value.fullName.trim() || data.value.fullName.trim().length < 2) return 'Enter your full name.'
        if (!isUsername(data.value.username)) return 'Username must be 3–20 letters, numbers, dots or underscores.'
        return null
      default:
        return null
    }
  })

  const canContinue = computed(() => stepError.value === null)

  function next(): boolean {
    if (!canContinue.value) return false
    if (stepIndex.value < onboardingSteps.length - 1) stepIndex.value += 1
    return true
  }

  function back() {
    if (stepIndex.value > 0) stepIndex.value -= 1
  }

  function goTo(index: number) {
    stepIndex.value = Math.max(0, Math.min(index, onboardingSteps.length - 1))
  }

  function reset() {
    stepIndex.value = 0
    data.value = emptyData()
    submitted.value = false
  }

  function complete() {
    if (!data.value.primarySport) return false
    const user = useUserStore()
    user.completeOnboarding({
      sports: data.value.sports,
      primarySport: data.value.primarySport,
      playingStyle: data.value.playingStyle ?? '',
      experience: data.value.experience ?? 'intermediate',
      goals: data.value.goals,
      fullName: data.value.fullName.trim(),
      username: data.value.username.trim(),
      countryCode: data.value.countryCode,
      dominantHand: data.value.dominantHand
    })
    if (data.value.heightCm) user.updateProfile({ heightCm: data.value.heightCm })
    if (data.value.weightKg) user.updateProfile({ weightKg: data.value.weightKg })

    const auth = useAuthStore()
    auth.markOnboarded()

    if (data.value.planId !== 'free') {
      const subscription = useSubscriptionStore()
      subscription.setPlan(data.value.planId, 'monthly', true)
    }
    submitted.value = true
    return true
  }

  return {
    stepIndex,
    data,
    step,
    steps: onboardingSteps,
    progress,
    isFirstStep,
    isLastStep,
    totalSteps,
    stepError,
    canContinue,
    submitted,
    toggleSport,
    setPrimarySport,
    toggleGoal,
    next,
    back,
    goTo,
    reset,
    complete
  }
})
