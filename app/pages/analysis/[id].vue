<script setup lang="ts">
import { computed, ref } from 'vue'
import { getSport } from '~/config/sports'
import VideoPlayer from '~/components/analysis/VideoPlayer.vue'
import { formatDate, formatDuration, formatBytes } from '~/utils/format'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const toast = useToast()
const player = ref<InstanceType<typeof VideoPlayer> | null>(null)

const { report, loading, notFound } = useAnalysisReport(String(route.params.id))
const sport = computed(() => (report.value ? getSport(report.value.sport) : null))
const flaggedFrames = computed(() => report.value?.phases.flatMap((phase) => phase.flaggedFrames) ?? [])
const reportedPhase = ref<string | null>(null)
const racketSpeed = computed(() => {
  const metric = report.value?.metrics.find((item) => /racket.*speed/i.test(item.label))
  return metric ? `${metric.value} ${metric.unit}` : 'Not measured'
})
const contactPoint = computed(() => {
  const metric = report.value?.metrics.find((item) => /contact/i.test(item.label))
  return metric ? metric.note ?? 'Contact in front of the lead hip' : 'Contact in front of the lead hip'
})

useHead(() => ({ title: report.value ? `${report.value.strokeName} analysis` : 'Analysis report' }))

function seek(ms: number) {
  player.value?.seekTo(ms)
}

async function share() {
  if (!import.meta.client || !report.value) return
  const url = window.location.href
  try {
    if (navigator.share) {
      await navigator.share({ title: `${report.value.strokeName} analysis`, url })
      return
    }
    await navigator.clipboard.writeText(url)
    toast.success('Link copied', 'Report links open the same demonstration data.')
  } catch {
    toast.info('Sharing unavailable', 'Copy the URL from your browser to share this report.')
  }
}

function printReport() {
  if (import.meta.client) window.print()
}

const confidenceTone = computed(() => {
  const value = report.value?.confidence ?? 0
  return value >= 80 ? 'positive' : value >= 65 ? 'warning' : 'negative'
})
</script>

<template>
  <div>
    <div v-if="loading" class="space-y-4">
      <AppSkeleton height="h-8" />
      <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div class="space-y-4">
          <AppSkeleton height="h-56" rounded="rounded-2xl" />
          <AppSkeleton :lines="4" />
        </div>
        <AppSkeleton height="h-72" rounded="rounded-2xl" />
      </div>
    </div>

    <AppEmptyState
      v-else-if="notFound"
      icon="file"
      title="Report not found"
      description="This analysis does not exist in this session. New analyses stay in memory until the results API is connected."
    >
      <AppButton to="/analyze" icon="scan">Start an analysis</AppButton>
      <AppButton variant="secondary" to="/video" icon="video">Open video library</AppButton>
    </AppEmptyState>

    <div v-else-if="report">
      <PageHeader
        :eyebrow="`${sport?.name} · ${formatDate(report.createdAt)}`"
        :title="`${report.strokeName} analysis`"
        :description="report.summary"
        back-to="/video"
        back-label="Video library"
      >
        <template #actions>
          <DemoBadge label="Demonstration data" />
          <AppButton size="sm" variant="secondary" icon="share" @click="share">Share</AppButton>
          <AppButton size="sm" variant="secondary" icon="download" @click="printReport">Print / PDF</AppButton>
        </template>
      </PageHeader>

      <div class="mb-4 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[11px] leading-relaxed text-warning">
        <AppIcon name="alert-triangle" :size="14" class="mt-0.5 shrink-0" />
        <p>
          <span class="font-semibold">Demonstration values.</span>
          No AI engine produced these numbers. They exercise the report interface and stay labelled throughout.
        </p>
      </div>

      <!-- Score strip -->
      <div class="mb-4 grid gap-3 sm:grid-cols-[auto_1fr] sm:items-stretch">
        <AppCard class="flex items-center gap-4">
          <ProgressRing :value="report.overallScore" :size="104" :stroke="8" label="Score" :delta="report.scoreDelta" />
          <div class="min-w-0">
            <p class="text-[10px] uppercase tracking-[0.12em] text-subtle">Overall performance</p>
            <p class="mt-1 text-[13px] font-medium text-ink">
              {{ report.overallScore >= 85 ? 'Strong session' : report.overallScore >= 70 ? 'Solid foundations' : 'Building the basics' }}
            </p>
            <p class="mt-0.5 text-[11px] text-subtle">
              vs previous {{ report.scoreDelta > 0 ? '+' : '' }}{{ report.scoreDelta }} points
            </p>
            <AppBadge class="mt-2" :variant="confidenceTone" icon="activity">{{ report.confidence }}% report confidence</AppBadge>
          </div>
        </AppCard>

        <AppCard>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div v-for="item in [
              { label: 'Phases', value: `${report.phases.length}` },
              { label: 'Metrics', value: `${report.metrics.length}` },
              { label: 'Clip length', value: formatDuration(report.durationMs) },
              { label: 'File size', value: formatBytes(report.fileSizeBytes) }
            ]" :key="item.label">
              <p class="text-[9px] uppercase tracking-[0.1em] text-subtle">{{ item.label }}</p>
              <p class="mt-0.5 font-display text-sm font-semibold text-ink">{{ item.value }}</p>
            </div>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-[10px] text-subtle">
            <SportBadge :sport-id="report.sport" />
            <span class="inline-flex items-center gap-1"><AppIcon name="camera" :size="11" /> {{ report.fileName }}</span>
            <span v-if="report.engineVersion" class="inline-flex items-center gap-1"><AppIcon name="cpu" :size="11" /> {{ report.engineVersion }}</span>
          </div>
        </AppCard>
      </div>

      <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-5">
        <div class="min-w-0 space-y-4">
          <VideoPlayer
            ref="player"
            :src="report.videoUrl"
            :poster="report.thumbnailUrl"
            :duration-ms="report.durationMs"
            :phases="report.phases"
            :pose-frames="report.poseFrames ?? []"
            :flagged-frames="flaggedFrames"
            :label="`${report.strokeName} · ${sport?.name}`"
            :empty-message="
              report.videoUrl
                ? 'Video unavailable.'
                : 'This demonstration report has no clip attached. Upload a new analysis to review playback, slow motion and frame stepping.'
            "
          />

          <AppCard>
            <SectionHeader
              title="Swing path"
              subtitle="Racket-head trajectory across the stroke · illustrative overlay"
            />
            <TrajectoryOverlay :phases="report.phases" :speed="racketSpeed" :contact="contactPoint" />
            <p class="mt-2 text-[10px] leading-relaxed text-subtle">
              This arc is a diagram, not tracked footage. When the analysis engine is connected, the overlay will be
              plotted from detected keypoints on your own clip.
            </p>
          </AppCard>

          <AppCard>
            <SectionHeader title="Phase breakdown" subtitle="Tap a phase to seek the clip · flagged frames need review" />
            <PhaseBreakdown :phases="report.phases" :active-key="reportedPhase" @seek="seek" />
          </AppCard>

          <AppCard>
            <SectionHeader title="Performance metrics" subtitle="Scored against sport benchmarks · demonstration data" />
            <MetricGrid :metrics="report.metrics" />
          </AppCard>

          <AppCard>
            <SectionHeader title="Joint angles" subtitle="Measured angle versus typical range" />
            <JointAngleList :joints="report.jointAngles" />
          </AppCard>

          <AppCard>
            <SectionHeader title="Coaching findings" subtitle="Strengths, weaknesses and prioritised actions" />
            <FindingsPanel :findings="report.findings" />
          </AppCard>

          <div class="flex flex-col gap-2 sm:flex-row">
            <AppButton block icon="scan" to="/analyze">Analyze another clip</AppButton>
            <AppButton block variant="secondary" icon="sparkles" to="/coach">Discuss with AI Coach</AppButton>
          </div>
        </div>

        <aside class="space-y-4">
          <AppCard>
            <SectionHeader title="Session notes" subtitle="Provided during capture" />
            <p class="text-[11px] leading-relaxed text-muted">{{ report.notes || 'No notes were added for this clip.' }}</p>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <div class="rounded-lg border border-line bg-surface-2 p-2">
                <p class="text-[9px] uppercase tracking-wider text-subtle">Confidence</p>
                <p class="mt-0.5 text-[12px] font-medium text-ink">{{ report.confidence }}%</p>
              </div>
              <div class="rounded-lg border border-line bg-surface-2 p-2">
                <p class="text-[9px] uppercase tracking-wider text-subtle">Flagged frames</p>
                <p class="mt-0.5 text-[12px] font-medium text-ink">{{ flaggedFrames.length }}</p>
              </div>
            </div>
          </AppCard>

          <AppCard>
            <SectionHeader title="Top action" subtitle="Highest-impact recommendation" />
            <template v-if="report.findings.find((f) => f.type === 'recommendation')">
              <p class="text-[12px] font-medium text-ink">{{ report.findings.find((f) => f.type === 'recommendation')?.title }}</p>
              <p class="mt-1 text-[11px] leading-relaxed text-subtle">
                {{ report.findings.find((f) => f.type === 'recommendation')?.detail }}
              </p>
              <AppButton size="sm" class="mt-3" variant="secondary" to="/training" icon-right="arrow-right">Add to training</AppButton>
            </template>
          </AppCard>

          <div class="rounded-xl border border-line bg-surface-2 p-3">
            <p class="text-[11px] font-medium text-ink">Connecting the real engine</p>
            <p class="mt-1 text-[10px] leading-relaxed text-subtle">
              This page already consumes the shape of
              <code class="rounded bg-surface-3 px-1 py-0.5">GET /api/v1/analyses/:id</code>. Swap the fixture source in
              the analysis store for the API response and every element becomes live.
            </p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
