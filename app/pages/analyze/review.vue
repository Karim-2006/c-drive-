<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatBytes, formatDuration } from '~/utils/format'
import { getSport } from '~/config/sports'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Review clip' })

const store = useAnalysisStore()
const toast = useToast()
const subscription = useSubscriptionStore()
const { evaluate, verdict } = useCaptureQuality()
const flow = useAnalysisFlow()

const video = computed(() => store.draft.video)
const sport = computed(() => getSport(store.draft.sportId))
const stroke = computed(() => store.draftStroke)
const checks = computed(() => evaluate(video.value, store.draft.angle))
const state = computed(() => verdict(checks.value))
const starting = ref(false)
const showNotes = ref(false)

const notes = computed({
  get: () => store.draft.notes,
  set: (value: string) => store.setNotes(value)
})

const blocked = computed(() => state.value === 'blocked')

async function startAnalysis() {
  if (!video.value) return
  if (blocked.value) {
    toast.error('Clip needs attention', 'Fix the blocking capture issue or choose a different clip.')
    return
  }
  starting.value = true
  store.setQuality(checks.value)
  await flow.start()
  starting.value = false
}

const qualityTone = computed(() => (state.value === 'blocked' ? 'negative' : state.value === 'review' ? 'warning' : 'positive'))
</script>

<template>
  <div v-if="video">
    <PageHeader
      back-to="/analyze"
      back-label="Back to setup"
      eyebrow="Step 4 of 5"
      title="Review your clip"
      description="Check playback, framing and capture quality before starting the pipeline."
    >
      <template #actions>
        <AppBadge :variant="qualityTone === 'negative' ? 'negative' : qualityTone === 'warning' ? 'warning' : 'positive'" icon="aperture">
          {{ state === 'blocked' ? 'Fix required' : state === 'review' ? 'Review advised' : 'Ready' }}
        </AppBadge>
      </template>
    </PageHeader>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-5">
      <div class="min-w-0 space-y-4">
        <VideoPlayer
          :src="video.objectUrl"
          :duration-ms="video.durationMs"
          :label="`${stroke?.name ?? 'Clip'} · ${video.source === 'record' ? 'Recorded' : 'Uploaded'}`"
          :pose-frames="[]"
          :show-pose-default="false"
        />

        <AppCard>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate text-[13px] font-medium text-ink">{{ video.fileName }}</p>
              <p class="mt-0.5 text-[11px] text-subtle">
                {{ formatDuration(video.durationMs) }} · {{ formatBytes(video.fileSizeBytes) }} · {{ video.width }}×{{ video.height }}
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <AppButton size="sm" variant="secondary" icon="rotate-ccw" to="/analyze">Replace clip</AppButton>
              <AppButton size="sm" variant="ghost" icon="video" to="/analyze/camera">Retake with camera</AppButton>
            </div>
          </div>

          <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div v-for="item in [
              { label: 'Sport', value: sport?.name ?? '—' },
              { label: 'Stroke', value: stroke?.name ?? '—' },
              { label: 'Angle', value: store.draft.angle === 'rear-quarter' ? 'Rear 45°' : store.draft.angle },
              { label: 'Source', value: video.source === 'record' ? 'Camera' : 'Upload' }
            ]" :key="item.label" class="rounded-lg border border-line bg-surface-2 px-2.5 py-2">
              <p class="text-[9px] uppercase tracking-[0.1em] text-subtle">{{ item.label }}</p>
              <p class="mt-0.5 truncate text-[12px] font-medium capitalize text-ink">{{ item.value }}</p>
            </div>
          </div>
        </AppCard>

        <AppCard>
          <button type="button" class="flex w-full items-center justify-between gap-3 text-left" @click="showNotes = !showNotes">
            <div>
              <h2 class="text-[15px] font-semibold text-ink">Notes</h2>
              <p class="text-[11px] text-subtle">{{ notes ? 'Added to this report' : 'Optional context for your report' }}</p>
            </div>
            <AppIcon name="chevron-down" :size="16" class="text-subtle transition" :class="showNotes ? 'rotate-180' : ''" />
          </button>
          <div v-show="showNotes || notes" class="mt-3">
            <AppTextarea
              v-model="notes"
              label="Capture notes"
              placeholder="e.g. 5 forehands, side angle, tripod at 5 m"
              :maxlength="280"
            />
          </div>
        </AppCard>

        <div class="sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 lg:static">
          <div class="rc-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
            <div class="min-w-0 flex-1">
              <p class="text-[12px] font-medium text-ink">
                {{ subscription.credits.remaining }} credit{{ subscription.credits.remaining === 1 ? '' : 's' }} remaining
              </p>
              <p class="text-[11px] text-subtle">Processing is simulated in this preview — no engine is connected.</p>
            </div>
            <div class="flex gap-2">
              <AppButton variant="secondary" size="md" to="/analyze">Edit setup</AppButton>
              <AppButton size="md" :loading="starting" icon="play" :disabled="blocked" @click="startAnalysis">
                Start analysis
              </AppButton>
            </div>
          </div>
        </div>
      </div>

      <aside class="space-y-4">
        <QualityCheckList :checks="checks" />

        <AppCard>
          <SectionHeader title="Before you continue" subtitle="Improves report reliability" />
          <ul class="space-y-2">
            <li v-for="item in [
              'Full body visible from feet to racket tip',
              'One clear repetition with the recovery included',
              'Camera locked off and stable',
              'Even lighting on the player'
            ]" :key="item" class="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
              <AppIcon name="check" :size="12" class="mt-0.5 shrink-0 text-lime-text" />
              {{ item }}
            </li>
          </ul>
        </AppCard>

        <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
          <p class="font-medium">What the pipeline will show</p>
          <p class="mt-1 opacity-90">
            Seven stages from video preparation to coaching feedback. The result is a demonstration report flagged
            throughout — replace the simulator with the analysis API to make it real.
          </p>
        </div>
      </aside>
    </div>
  </div>

  <AppEmptyState
    v-else
    icon="film"
    title="No clip in this session"
    description="Choose a sport and stroke, then upload or record a clip before reviewing."
  >
    <AppButton to="/analyze" icon="scan">Set up an analysis</AppButton>
  </AppEmptyState>
</template>
