<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { processingStages } from '~/config/pipeline'
import { formatDuration } from '~/utils/format'
import { getSport } from '~/config/sports'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Processing' })

const store = useAnalysisStore()
const subscription = useSubscriptionStore()
const router = useRouter()
const toast = useToast()

const job = store.job
const running = computed(() => job.status === 'running')
const completed = computed(() => job.status === 'completed')
const cancelled = computed(() => job.status === 'cancelled' || job.status === 'failed')
const elapsed = ref(0)
let tick: ReturnType<typeof setInterval> | null = null

const sport = computed(() => getSport(store.draft.sportId))
const stroke = computed(() => store.draftStroke)
const report = computed(() => (job.id ? store.getReport(job.id) : null))

if (import.meta.client) {
  tick = setInterval(() => {
    if (job.startedAt) elapsed.value = Date.now() - job.startedAt
  }, 250)
}

onBeforeUnmount(() => {
  if (tick) clearInterval(tick)
})

// If nothing is running (e.g. a page refresh), send the user back to setup.
onMounted(() => {
  if (job.status === 'idle') {
    router.replace('/analyze')
  }
})

async function cancel() {
  store.cancelJob()
  subscription.refundCredit()
  toast.info('Analysis cancelled', 'Your credit was refunded.')
  await router.push('/analyze')
}

function openReport() {
  if (job.id) router.push(`/analysis/${job.id}`)
}

const progress = computed(() => (completed.value ? 100 : job.progress))
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader
      eyebrow="Pipeline"
      :title="completed ? 'Preview report ready' : cancelled ? 'Analysis stopped' : 'Analyzing your motion'"
      :description="
        completed
          ? 'The simulated pipeline finished. The report below is demonstration data.'
          : cancelled
            ? 'The pipeline was stopped and your credit was refunded.'
            : 'Seven stages from video preparation to coaching feedback.'
      "
      :back-to="completed || cancelled ? '/analyze' : undefined"
      back-label="Back to setup"
    />

    <!-- Simulation notice -->
    <div class="mb-4 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[11px] leading-relaxed text-warning">
      <AppIcon name="alert-triangle" :size="14" class="mt-0.5 shrink-0" />
      <p>
        <span class="font-semibold">Pipeline preview — no analysis engine connected.</span>
        Stages advance locally to demonstrate the interface. No video is processed and the final report is
        demonstration data.
      </p>
    </div>

    <div class="grid gap-4 sm:grid-cols-[1fr_280px]">
      <AppCard class="relative overflow-hidden">
        <div class="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/10 blur-3xl" aria-hidden="true" />

        <div class="relative flex flex-col items-center text-center">
          <div class="relative grid h-32 w-32 place-items-center">
            <svg viewBox="0 0 120 120" class="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--rc-surface-3)" stroke-width="6" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#D4FF54"
                stroke-width="6"
                stroke-linecap="round"
                :stroke-dasharray="`${(progress / 100) * 326.7} 326.7`"
                class="transition-[stroke-dasharray] duration-500"
              />
            </svg>
            <div class="relative text-center">
              <p class="font-display text-2xl font-semibold text-ink">{{ progress }}<span class="text-sm text-subtle">%</span></p>
              <p class="text-[9px] uppercase tracking-[0.14em] text-subtle">{{ completed ? 'Complete' : cancelled ? 'Stopped' : 'Processing' }}</p>
            </div>
            <span v-if="running" class="absolute inset-2 rounded-full border border-lime/20 animate-pulse-ring" aria-hidden="true" />
          </div>

          <p class="mt-3 text-[13px] font-medium text-ink">
            {{ stroke?.name }} · {{ sport?.name }}
          </p>
          <p class="mt-0.5 text-[11px] text-subtle">
            {{ running ? store.currentStage.label : completed ? 'Demonstration report generated' : 'Pipeline stopped' }}
          </p>
          <p v-if="job.startedAt" class="mt-1 text-[10px] tabular-nums text-subtle">Elapsed {{ formatDuration(elapsed) }}</p>
        </div>

        <div class="mt-5">
          <ProcessingPipeline :stages="processingStages" :active-index="job.stageIndex" :status="job.status" />
        </div>

        <div v-if="running" class="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
          <p class="text-[10px] leading-relaxed text-subtle">You can leave this screen — this preview keeps state only while the page is open.</p>
          <AppButton size="sm" variant="ghost" icon="x" @click="cancel">Cancel</AppButton>
        </div>

        <div v-if="completed" class="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row">
          <AppButton block icon-right="arrow-right" @click="openReport">View demonstration report</AppButton>
          <AppButton block variant="secondary" to="/analyze" icon="scan">New analysis</AppButton>
        </div>

        <div v-if="cancelled" class="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row">
          <AppButton block to="/analyze" icon="rotate-ccw">Start again</AppButton>
          <AppButton block variant="secondary" to="/dashboard">Back to dashboard</AppButton>
        </div>
      </AppCard>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Clip" subtitle="This session" />
          <video
            v-if="store.draft.video?.objectUrl"
            :src="store.draft.video.objectUrl"
            class="aspect-video w-full rounded-lg bg-black object-contain"
            muted
            playsinline
            controls
            preload="metadata"
          />
          <p v-else class="text-[11px] text-subtle">No clip preview available.</p>
          <dl class="mt-3 space-y-1.5 text-[11px]">
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">File</dt>
              <dd class="max-w-[150px] truncate text-ink">{{ store.draft.video?.fileName ?? '—' }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Duration</dt>
              <dd class="text-ink">{{ store.draft.video ? formatDuration(store.draft.video.durationMs) : '—' }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Angle</dt>
              <dd class="capitalize text-ink">{{ store.draft.angle === 'rear-quarter' ? 'Rear 45°' : store.draft.angle }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Credits</dt>
              <dd class="text-ink">{{ subscription.credits.remaining }} left</dd>
            </div>
          </dl>
        </AppCard>

        <AppCard>
          <SectionHeader title="How stages work" subtitle="Connects to the analysis job API" />
          <p class="text-[11px] leading-relaxed text-muted">
            Each stage maps to a job status returned by <code class="rounded bg-surface-3 px-1 py-0.5 text-[10px] text-lime-text">GET /api/v1/analyses/:id</code>.
            When the engine is connected, progress will be driven by the API instead of the local simulator.
          </p>
          <div class="mt-3 space-y-1.5">
            <div v-for="stage in processingStages" :key="stage.id" class="flex items-center justify-between gap-2 text-[10px]">
              <span class="truncate text-subtle">{{ stage.label }}</span>
              <span class="shrink-0 text-subtle">weight {{ stage.weight }}</span>
            </div>
          </div>
        </AppCard>

        <AppCard v-if="completed && report">
          <SectionHeader title="Demo score" :subtitle="stroke?.name" />
          <div class="flex items-center gap-3">
            <ProgressRing :value="report.overallScore" :size="84" :stroke="7" label="Score" />
            <div class="min-w-0">
              <DemoBadge label="Demonstration" />
              <p class="mt-1.5 text-[11px] leading-relaxed text-subtle">{{ report.confidence }}% confidence placeholder</p>
            </div>
          </div>
        </AppCard>
      </aside>
    </div>
  </div>
</template>
