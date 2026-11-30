import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import type {
  AnalysisReport,
  AnalysisSummary,
  QualityCheckResult,
  SportId,
  VideoDraft
} from '~/types'
import {
  createDemoReportForDraft,
  demoReports,
  demoSummaries,
  getDemoReport,
  toSummary
} from '~/data/demo/analyses'
import { processingStages, totalStageWeight } from '~/config/pipeline'
import { getSport, getStroke } from '~/config/sports'

interface Draft {
  sportId: SportId
  strokeId: string | null
  notes: string
  source: 'upload' | 'record' | null
  angle: 'side' | 'rear-quarter' | 'front'
  video: VideoDraft | null
  quality: QualityCheckResult[] | null
}

type JobStatus = 'idle' | 'running' | 'completed' | 'failed' | 'cancelled'

const createDraft = (sportId: SportId = 'tennis'): Draft => ({
  sportId,
  strokeId: null,
  notes: '',
  source: null,
  angle: 'side',
  video: null,
  quality: null
})

export const useAnalysisStore = defineStore('analysis', () => {
  const reports = reactive<Record<string, AnalysisReport>>(
    Object.fromEntries(demoReports.map((report) => [report.id, report]))
  )
  const summaries = ref<AnalysisSummary[]>([...demoSummaries])
  const draft = ref<Draft>(createDraft())
  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
  const error = ref<string | null>(null)
  const filterSport = ref<SportId | 'all'>('all')

  const job = reactive({
    id: null as string | null,
    status: 'idle' as JobStatus,
    stageIndex: 0,
    progress: 0,
    startedAt: 0,
    demo: true,
    error: null as string | null
  })

  let timer: ReturnType<typeof setTimeout> | null = null

  const recent = computed(() =>
    [...summaries.value].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  )

  const filteredSummaries = computed(() =>
    recent.value.filter((item) => filterSport.value === 'all' || item.sport === filterSport.value)
  )

  const draftSport = computed(() => getSport(draft.value.sportId))
  const draftStroke = computed(() =>
    draft.value.strokeId ? getStroke(draft.value.sportId, draft.value.strokeId) : null
  )
  const isDraftReady = computed(() => Boolean(draft.value.strokeId && draft.value.video))

  const completedCount = computed(() => summaries.value.filter((item) => item.status !== 'failed').length)
  const averageScore = computed(() => {
    const scored = summaries.value.filter((item) => item.overallScore != null)
    if (!scored.length) return 0
    return Math.round(scored.reduce((sum, item) => sum + (item.overallScore ?? 0), 0) / scored.length)
  })

  const currentStage = computed(() => processingStages[job.stageIndex] ?? processingStages[0])

  function clearJobTimer() {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  function resetDraft() {
    draft.value = createDraft(draft.value.sportId)
  }

  function setSport(sportId: SportId) {
    if (draft.value.sportId === sportId) return
    draft.value = { ...draft.value, sportId, strokeId: null, angle: getSport(sportId)?.capture.angles[0]?.id ?? 'side' }
  }

  function setStroke(strokeId: string) {
    const stroke = getStroke(draft.value.sportId, strokeId)
    draft.value = {
      ...draft.value,
      strokeId,
      angle: stroke?.recommendedAngle ?? draft.value.angle
    }
  }

  function setVideo(video: VideoDraft | null) {
    draft.value = { ...draft.value, video, source: video?.source ?? null }
  }

  function setNotes(notes: string) {
    draft.value = { ...draft.value, notes }
  }

  function setAngle(angle: Draft['angle']) {
    draft.value = { ...draft.value, angle }
  }

  function setQuality(quality: QualityCheckResult[]) {
    draft.value = { ...draft.value, quality }
  }

  function getReport(id: string): AnalysisReport | null {
    if (reports[id]) return reports[id]
    const demo = getDemoReport(id)
    if (demo) {
      reports[id] = demo
      return demo
    }
    return null
  }

  function getSummary(id: string): AnalysisSummary | null {
    return summaries.value.find((item) => item.id === id) ?? null
  }

  /**
   * Starts a pipeline PREVIEW. No analysis engine is connected: stages are simulated
   * locally and the resulting report is explicitly flagged as demonstration data.
   */
  function submitDraft(): { ok: boolean; id?: string; error?: string } {
    if (!draft.value.strokeId) return { ok: false, error: 'Choose a stroke to analyze.' }
    if (!draft.value.video) return { ok: false, error: 'Add a clip before starting the analysis.' }

    const id = `an-${Date.now().toString(36)}`
    const strokeName = draftStroke.value?.name ?? 'Stroke'
    job.id = id
    job.status = 'running'
    job.stageIndex = 0
    job.progress = 0
    job.startedAt = Date.now()
    job.error = null

    summaries.value = [
      {
        id,
        sport: draft.value.sportId,
        strokeId: draft.value.strokeId,
        strokeName,
        status: 'processing',
        createdAt: new Date().toISOString(),
        overallScore: null,
        scoreDelta: null,
        thumbnailUrl: `/images/analysis-${draft.value.sportId}.jpg`,
        isDemo: true
      },
      ...summaries.value
    ]

    runSimulation(id)
    return { ok: true, id }
  }

  function advanceProgress(stageIndex: number) {
    const done = processingStages
      .slice(0, stageIndex)
      .reduce((sum, stage) => sum + stage.weight, 0)
    const partial = (processingStages[stageIndex]?.weight ?? 0) * 0.35
    job.progress = Math.min(99, Math.round(((done + partial) / totalStageWeight) * 100))
  }

  function runSimulation(id: string) {
    clearJobTimer()
    const step = (index: number) => {
      if (job.id !== id || job.status !== 'running') return
      job.stageIndex = Math.min(index, processingStages.length - 1)
      advanceProgress(index)
      if (index >= processingStages.length) {
        finishJob(id)
        return
      }
      timer = setTimeout(() => step(index + 1), 900 + (index % 3) * 250)
    }
    timer = setTimeout(() => step(0), 500)
  }

  function finishJob(id: string) {
    const report = createDemoReportForDraft({
      id,
      sport: draft.value.sportId,
      strokeId: draft.value.strokeId ?? 'forehand',
      notes: draft.value.notes || undefined,
      fileName: draft.value.video?.fileName,
      durationMs: draft.value.video?.durationMs
    })
    if (draft.value.video?.objectUrl) {
      report.videoUrl = draft.value.video.objectUrl
      report.thumbnailUrl = null
    }
    reports[id] = report
    summaries.value = summaries.value.map((item) =>
      item.id === id ? { ...toSummary(report), status: 'demo' } : item
    )
    job.status = 'completed'
    job.progress = 100
    job.stageIndex = processingStages.length - 1
    clearJobTimer()

    const user = useUserStore()
    user.updateStats({ totalAnalyses: user.stats.totalAnalyses + 1 })
    const notifications = useNotificationStore()
    notifications.push({
      category: 'analysis',
      title: 'Demo analysis complete',
      body: `Pipeline preview finished for your ${report.strokeName.toLowerCase()} clip. Values are demonstration data.`,
      href: `/analysis/${id}`,
      actionLabel: 'View report',
      isDemo: true
    })
  }

  function cancelJob() {
    clearJobTimer()
    if (job.id) {
      summaries.value = summaries.value.map((item) =>
        item.id === job.id ? { ...item, status: 'failed' } : item
      )
    }
    job.status = 'cancelled'
    job.progress = 0
  }

  function failJob(message: string) {
    clearJobTimer()
    job.status = 'failed'
    job.error = message
    if (job.id) {
      summaries.value = summaries.value.map((item) => (item.id === job.id ? { ...item, status: 'failed' } : item))
    }
  }

  function deleteSummary(id: string) {
    summaries.value = summaries.value.filter((item) => item.id !== id)
  }

  return {
    reports,
    summaries,
    recent,
    filteredSummaries,
    filterSport,
    draft,
    draftSport,
    draftStroke,
    isDraftReady,
    status,
    error,
    job,
    currentStage,
    completedCount,
    averageScore,
    setSport,
    setStroke,
    setVideo,
    setNotes,
    setAngle,
    setQuality,
    resetDraft,
    getReport,
    getSummary,
    submitDraft,
    cancelJob,
    failJob,
    deleteSummary,
    clearJobTimer
  }
})
