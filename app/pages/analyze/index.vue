<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatBytes, formatDuration } from '~/utils/format'
import { getSport } from '~/config/sports'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Analyze' })

const store = useAnalysisStore()
const router = useRouter()
const route = useRoute()
const toast = useToast()
const subscription = useSubscriptionStore()

const mode = ref<'upload' | 'record'>(route.query.mode === 'record' ? 'record' : 'upload')
const notes = computed({
  get: () => store.draft.notes,
  set: (value: string) => store.setNotes(value)
})

const videoFile = useVideoFile()
const loading = computed(() => videoFile.probing.value)

const sport = computed(() => getSport(store.draft.sportId))
const stroke = computed(() => store.draftStroke)
const video = computed(() => store.draft.video)
const ready = computed(() => Boolean(store.draft.strokeId && video.value))

function onSport(id: typeof store.draft.sportId) {
  store.setSport(id)
}

async function onFile(file: File) {
  const result = await videoFile.load(file, { source: 'upload' })
  if (!result) {
    toast.error('Could not use that clip', videoFile.error.value ?? 'Try a different file.')
    return
  }
  store.setVideo(result)
  toast.success('Clip added', `${result.fileName} · ${formatDuration(result.durationMs)}`)
}

function removeClip() {
  videoFile.clear()
  store.setVideo(null)
  store.setQuality([])
}

function goReview() {
  if (!store.draft.strokeId) {
    toast.error('Choose a stroke', 'Select the technique you want analyzed.')
    return
  }
  if (!video.value) {
    toast.error('Add a clip', 'Upload a video or record one with the camera guide.')
    return
  }
  router.push('/analyze/review')
}

const noCredits = computed(() => subscription.credits.total > 0 && subscription.credits.remaining <= 0)
</script>

<template>
  <div>
    <PageHeader
      eyebrow="New analysis"
      title="Analyze your motion"
      description="Choose a sport and stroke, then add a clip. The camera guide helps you capture something the pipeline can measure reliably."
    >
      <template #actions>
        <AppBadge variant="warning" icon="info">Engine not connected</AppBadge>
      </template>
    </PageHeader>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-5">
      <div class="min-w-0 space-y-4">
        <!-- Sport -->
        <AppCard>
          <div class="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 class="text-[15px] font-semibold text-ink">1 · Sport</h2>
              <p class="text-[11px] text-subtle">Your primary sport is preselected</p>
            </div>
            <AppBadge variant="neutral">{{ sport?.strokes.length }} strokes</AppBadge>
          </div>
          <SportPicker :model-value="store.draft.sportId" @update:model-value="onSport" />
        </AppCard>

        <!-- Stroke -->
        <AppCard>
          <div class="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 class="text-[15px] font-semibold text-ink">2 · Stroke or technique</h2>
              <p class="text-[11px] text-subtle">Each stroke has its own phase model</p>
            </div>
            <NuxtLink
              v-if="store.draft.strokeId"
              :to="`/analyze/camera`"
              class="hidden items-center gap-1 text-[11px] font-medium text-lime-text hover:underline sm:inline-flex"
            >
              Camera guide
              <AppIcon name="arrow-right" :size="12" />
            </NuxtLink>
          </div>
          <StrokePicker :sport-id="store.draft.sportId" :model-value="store.draft.strokeId" @update:model-value="store.draft.strokeId = $event" />
          <p v-if="!store.draft.strokeId" class="mt-2 text-[11px] text-subtle">Select a stroke to continue.</p>
        </AppCard>

        <!-- Clip -->
        <AppCard>
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-semibold text-ink">3 · Add your clip</h2>
              <p class="text-[11px] text-subtle">Upload an existing video or record a new one</p>
            </div>
            <div class="flex rounded-full border border-line bg-surface-2 p-1">
              <button
                v-for="option in [{ id: 'upload', label: 'Upload', icon: 'upload' }, { id: 'record', label: 'Record', icon: 'camera' }] as const"
                :key="option.id"
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition"
                :class="mode === option.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
                @click="mode = option.id"
              >
                <AppIcon :name="option.icon" :size="12" />
                {{ option.label }}
              </button>
            </div>
          </div>

          <div v-if="video" class="rounded-xl border border-lime/30 bg-lime-soft/30 p-3">
            <div class="flex items-start gap-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-lime/30 bg-surface text-lime-text">
                <AppIcon name="film" :size="18" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-[13px] font-medium text-ink">{{ video.fileName }}</p>
                <p class="mt-0.5 text-[11px] text-subtle">
                  {{ formatDuration(video.durationMs) }} · {{ formatBytes(video.fileSizeBytes) }} · {{ video.width }}×{{ video.height }} ·
                  {{ video.source === 'record' ? 'Recorded' : 'Uploaded' }}
                </p>
              </div>
              <div class="flex gap-1.5">
                <AppButton size="icon-sm" variant="ghost" icon="rotate-ccw" aria-label="Replace clip" @click="removeClip" />
                <AppButton size="icon-sm" variant="secondary" icon="play" aria-label="Review clip" to="/analyze/review" />
              </div>
            </div>
            <video
              v-if="video.objectUrl"
              :src="video.objectUrl"
              class="mt-3 max-h-48 w-full rounded-lg bg-black object-contain"
              controls
              playsinline
              preload="metadata"
            />
          </div>

          <template v-else>
            <UploadDropzone v-if="mode === 'upload'" :loading="loading" @file="onFile" />

            <div v-else class="space-y-3">
              <CameraGuideOverlay
                :angle="store.draft.angle"
                :fps="sport?.capture.fps ?? 60"
                :distance="sport?.capture.distanceMetres ?? [4, 6]"
                :sport-name="sport?.name"
              />
              <div class="rounded-xl border border-line bg-surface-2 p-3">
                <p class="text-[12px] font-medium text-ink">Record with the in-app camera</p>
                <p class="mt-0.5 text-[11px] leading-relaxed text-subtle">
                  The live preview shows the framing guide. Recording happens locally on your device in this preview.
                </p>
                <AppButton class="mt-3" size="sm" icon="camera" to="/analyze/camera">Open camera &amp; record</AppButton>
              </div>
            </div>
          </template>
        </AppCard>

        <!-- Notes -->
        <AppCard>
          <AppTextarea
            v-model="notes"
            label="Notes for your report (optional)"
            placeholder="e.g. 5 forehands from the baseline, side angle, 5 m away"
            :maxlength="280"
            hint="Capture conditions help you repeat the setup for a fair comparison."
          />
        </AppCard>

        <!-- CTA -->
        <div v-if="noCredits" class="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[11px] text-warning">
          <AppIcon name="alert-triangle" :size="14" class="mt-0.5" />
          <p>No analysis credits left this cycle. Upgrade or wait for renewal — <NuxtLink to="/subscription/plans" class="font-medium underline">compare plans</NuxtLink>.</p>
        </div>

        <div class="sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 lg:static">
          <div class="rc-card flex items-center gap-3 p-3">
            <div class="min-w-0 flex-1">
              <p class="truncate text-[12px] font-medium text-ink">
                {{ stroke ? `${stroke.name} · ${sport?.name}` : 'No stroke selected' }}
              </p>
              <p class="truncate text-[11px] text-subtle">
                {{ video ? 'Clip ready — review quality next' : 'Add a clip to continue' }}
              </p>
            </div>
            <AppButton :disabled="!ready" :loading="loading" icon-right="arrow-right" @click="goReview">Review clip</AppButton>
          </div>
        </div>
      </div>

      <!-- Side -->
      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Capture checklist" :subtitle="`${sport?.name} · recommended ${sport?.capture.fps} fps`" />
          <ul class="space-y-2">
            <li v-for="tip in sport?.capture.tips ?? []" :key="tip" class="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
              <AppIcon name="check" :size="12" class="mt-0.5 shrink-0 text-lime-text" />
              {{ tip }}
            </li>
          </ul>
          <div class="mt-3 grid grid-cols-2 gap-2">
            <div class="rounded-lg border border-line bg-surface-2 p-2">
              <p class="text-[9px] uppercase tracking-wider text-subtle">Frame rate</p>
              <p class="mt-0.5 text-[12px] font-medium text-ink">{{ sport?.capture.fps }} fps</p>
            </div>
            <div class="rounded-lg border border-line bg-surface-2 p-2">
              <p class="text-[9px] uppercase tracking-wider text-subtle">Distance</p>
              <p class="mt-0.5 text-[12px] font-medium text-ink">
                {{ sport?.capture.distanceMetres[0] }}–{{ sport?.capture.distanceMetres[1] }} m
              </p>
            </div>
          </div>
          <p class="mt-2 text-[10px] leading-relaxed text-subtle">{{ sport?.capture.lighting }}</p>
        </AppCard>

        <AppCard>
          <SectionHeader title="What happens next" subtitle="Pipeline overview" />
          <ol class="space-y-2.5">
            <li v-for="(step, index) in ['Review clip & capture checks', 'Pipeline preview (simulated stages)', 'Demonstration report with metrics']" :key="step" class="flex items-start gap-2.5">
              <span class="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-[10px] font-semibold text-muted">
                {{ index + 1 }}
              </span>
              <span class="text-[11px] leading-relaxed text-muted">{{ step }}</span>
            </li>
          </ol>
          <p class="mt-3 rounded-lg border border-warning/20 bg-warning/5 px-2.5 py-2 text-[10px] leading-relaxed text-warning">
            The analysis engine is not connected. Processing runs a labelled simulation and produces demonstration
            values only.
          </p>
        </AppCard>

        <AppCard>
          <SectionHeader title="Credits" subtitle="This cycle" />
          <div class="flex items-end justify-between">
            <p class="font-display text-2xl font-semibold text-ink">
              {{ subscription.credits.remaining }}<span class="text-sm text-subtle">/{{ subscription.credits.total || '∞' }}</span>
            </p>
            <AppBadge :variant="subscription.lowCredits ? 'warning' : 'lime'">{{ subscription.plan.name }}</AppBadge>
          </div>
          <p class="mt-1.5 text-[11px] leading-relaxed text-subtle">
            1 credit per analysis. Credits are consumed when a job starts and refunded if it fails.
          </p>
        </AppCard>
      </aside>
    </div>
  </div>
</template>
