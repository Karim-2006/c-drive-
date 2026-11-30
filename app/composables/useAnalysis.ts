import type { ComputedRef, Ref } from 'vue'
import type { AnalysisReport, QualityCheckResult, VideoDraft } from '~/types'
import { qualityChecks } from '~/config/pipeline'
import { getSport } from '~/config/sports'

export type CaptureVerdict = 'ready' | 'review' | 'blocked'

/**
 * Capture pre-flight checks.
 * Only properties that can be measured locally (resolution, duration) are judged here.
 * Lighting, blur, framing, shake and angle require the capture-quality engine and are
 * surfaced as `pending` rather than invented.
 */
export function useCaptureQuality() {
  function evaluate(video: VideoDraft | null, angle: 'side' | 'rear-quarter' | 'front' = 'side'): QualityCheckResult[] {
    if (!video) return []

    const minDimension = Math.min(video.width, video.height)
    const resolution: QualityCheckResult =
      minDimension >= 720
        ? { id: 'good', severity: 'pass', title: 'Resolution', detail: `${video.width}×${video.height} meets the 720p minimum.` }
        : {
            id: 'low-resolution',
            severity: 'warning',
            title: 'Resolution',
            detail: `${video.width}×${video.height} is below 720p. Keypoint detail near the wrist may be limited.`
          }

    const duration: QualityCheckResult =
      video.durationMs >= 1200
        ? { id: 'good', severity: 'pass', title: 'Clip length', detail: 'At least one complete stroke is available.' }
        : {
            id: 'too-short',
            severity: 'fail',
            title: 'Clip length',
            detail: 'The clip is shorter than 1.2 s. Record a full repetition including the recovery.'
          }

    const enginePending: QualityCheckResult[] = (
      [
        ['poor-lighting', 'Lighting'],
        ['blurry', 'Sharpness'],
        ['cropped-body', 'Framing'],
        ['shaky', 'Stability'],
        ['wrong-angle', `Camera angle (${angle === 'side' ? 'side' : angle === 'rear-quarter' ? 'rear quarter' : 'front'})`]
      ] as const
    ).map(([id, label]) => ({
      id,
      severity: 'pending',
      title: label,
      detail: `${qualityChecks[id].detail} Waiting for the capture-quality engine.`
    }))

    return [resolution, duration, ...enginePending]
  }

  function verdict(checks: QualityCheckResult[]): CaptureVerdict {
    if (checks.some((check) => check.severity === 'fail')) return 'blocked'
    if (checks.some((check) => check.severity === 'warning')) return 'review'
    if (checks.some((check) => check.severity === 'pending')) return 'review'
    return 'ready'
  }

  /** Every possible state, used by the "preview states" switch in the review screen. */
  const previewStates = (Object.keys(qualityChecks) as (keyof typeof qualityChecks)[]).map((id) => ({
    id,
    ...qualityChecks[id]
  }))

  return { evaluate, verdict, previewStates }
}

/** Screen-facing analysis workflow helpers. */
export function useAnalysisFlow() {
  const store = useAnalysisStore()
  const subscription = useSubscriptionStore()
  const toast = useToast()
  const router = useRouter()

  const sport = computed(() => getSport(store.draft.sportId))

  function saveQuality(checks: QualityCheckResult[]) {
    store.setQuality(checks)
  }

  async function start() {
    if (!subscription.credits.remaining && subscription.credits.total > 0) {
      toast.error('No analysis credits left', 'Upgrade your plan or wait for the next renewal.')
      return { ok: false, id: undefined as string | undefined }
    }
    const result = store.submitDraft()
    if (!result.ok) {
      toast.error('Cannot start analysis', result.error)
      return result
    }
    subscription.consumeCredit()
    subscription.addUsage({
      description: `${store.draftStroke?.name ?? 'Stroke'} analysis — ${sport.value?.name ?? 'Sport'}`,
      credits: -1,
      type: 'analysis'
    })
    await router.push('/analyze/processing')
    return result
  }

  function cancel() {
    store.cancelJob()
  }

  return { store, subscription, sport, saveQuality, start, cancel }
}

/** Loads a report by id, distinguishing "not found" from a loading state. */
export function useAnalysisReport(id: MaybeRefOrGetter<string>): {
  report: ComputedRef<AnalysisReport | null>
  loading: Ref<boolean>
  notFound: ComputedRef<boolean>
} {
  const store = useAnalysisStore()
  const reportId = computed(() => toValue(id))
  const report = computed<AnalysisReport | null>(() => store.getReport(reportId.value))
  const loading = ref(!report.value)

  onMounted(() => {
    // Reserved hook for the results API: status will reflect the request once connected.
    setTimeout(() => {
      loading.value = false
    }, 220)
  })

  return { report, loading, notFound: computed(() => !loading.value && !report.value) }
}
