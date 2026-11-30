<script setup lang="ts">
import { computed, ref } from 'vue'
import { getSport } from '~/config/sports'
import CameraRecorder from '~/components/analysis/CameraRecorder.vue'
import { formatDuration } from '~/utils/format'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Camera guide' })

const store = useAnalysisStore()
const router = useRouter()
const toast = useToast()
const sport = computed(() => getSport(store.draft.sportId))
const stroke = computed(() => store.draftStroke)
const angle = computed({
  get: () => store.draft.angle,
  set: (value: 'side' | 'rear-quarter' | 'front') => store.setAngle(value)
})
const videoFile = useVideoFile()
const saving = ref(false)
const rec = ref<InstanceType<typeof CameraRecorder> | null>(null)

const angleMeta = computed(() => sport.value?.capture.angles.find((item) => item.id === angle.value))

async function onRecorded(payload: { blob: Blob; durationMs: number }) {
  saving.value = true
  const draft = await videoFile.load(payload.blob, { source: 'record', durationMs: payload.durationMs })
  saving.value = false
  if (!draft) {
    toast.error('Could not use the recording', videoFile.error.value ?? 'Try recording again.')
    return
  }
  store.setVideo(draft)
  toast.success('Recording ready', `${formatDuration(draft.durationMs)} captured · review the clip next`)
  router.push('/analyze/review')
}
</script>

<template>
  <div>
    <PageHeader
      back-to="/analyze"
      back-label="Back to analysis setup"
      eyebrow="Capture"
      title="Set up your camera"
      description="Good captures produce useful reports. Match the angle, distance and frame rate for your sport before you record."
    >
      <template #actions>
        <AppBadge v-if="sport" variant="neutral" icon="camera">{{ sport.capture.fps }} fps recommended</AppBadge>
      </template>
    </PageHeader>

    <div v-if="!stroke" class="mb-4 flex flex-col items-start gap-3 rounded-xl border border-warning/25 bg-warning/10 p-3 text-[12px] text-warning sm:flex-row sm:items-center sm:justify-between">
      <p>Choose a stroke first so the guide can recommend the right angle.</p>
      <AppButton size="sm" variant="secondary" to="/analyze" icon="arrow-left">Choose stroke</AppButton>
    </div>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-5">
      <div class="min-w-0 space-y-4">
        <AppCard>
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-semibold text-ink">Recommended angle</h2>
              <p class="text-[11px] text-subtle">
                {{ stroke ? `${stroke.name} · ${sport?.name}` : 'Select a stroke for tailored guidance' }}
              </p>
            </div>
            <div class="flex gap-1 rounded-full border border-line bg-surface-2 p-1">
              <button
                v-for="item in sport?.capture.angles ?? []"
                :key="item.id"
                type="button"
                class="rounded-full px-2.5 py-1.5 text-[11px] font-medium capitalize transition"
                :class="angle === item.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
                @click="angle = item.id"
              >
                {{ item.id === 'rear-quarter' ? 'Rear 45°' : item.id }}
              </button>
            </div>
          </div>

          <CameraGuideOverlay
            :angle="angle"
            :fps="sport?.capture.fps ?? 60"
            :distance="sport?.capture.distanceMetres ?? [4, 6]"
            :sport-name="sport?.name"
          />

          <p v-if="angleMeta" class="mt-2.5 text-[11px] leading-relaxed text-muted">
            <span class="font-medium text-ink">{{ angleMeta.label }}.</span> {{ angleMeta.description }}
          </p>
        </AppCard>

        <AppCard>
          <SectionHeader title="Record your clip" subtitle="In-app camera · stored locally" />
          <CameraRecorder ref="rec" @recorded="onRecorded" />
          <div v-if="saving" class="mt-3 flex items-center gap-2 text-[11px] text-muted">
            <AppIcon name="loader" :size="14" class="animate-spin" />
            Preparing clip…
          </div>
          <div class="mt-4 flex flex-wrap gap-2">
            <AppButton variant="secondary" size="sm" to="/analyze?mode=upload" icon="upload">Upload a clip instead</AppButton>
          </div>
        </AppCard>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Guidance" :subtitle="sport?.name" />
          <dl class="space-y-2.5">
            <div v-for="item in [
              { label: 'Frame rate', value: `${sport?.capture.fps} fps`, icon: 'timer' },
              { label: 'Distance', value: `${sport?.capture.distanceMetres[0]}–${sport?.capture.distanceMetres[1]} m`, icon: 'ruler' },
              { label: 'Camera height', value: sport?.capture.heightHint, icon: 'move' },
              { label: 'Shutter', value: sport?.capture.shutter, icon: 'aperture' }
            ]" :key="item.label" class="flex items-start gap-2.5">
              <span class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
                <AppIcon :name="item.icon" :size="13" />
              </span>
              <div class="min-w-0">
                <dt class="text-[10px] uppercase tracking-[0.1em] text-subtle">{{ item.label }}</dt>
                <dd class="text-[12px] leading-snug text-ink">{{ item.value }}</dd>
              </div>
            </div>
          </dl>
          <div class="mt-3 rounded-lg border border-line bg-surface-2 p-2.5">
            <p class="text-[10px] uppercase tracking-[0.1em] text-subtle">Lighting</p>
            <p class="mt-0.5 text-[11px] leading-relaxed text-muted">{{ sport?.capture.lighting }}</p>
          </div>
        </AppCard>

        <AppCard v-if="angleMeta">
          <SectionHeader title="Framing checklist" :subtitle="angleMeta.label" />
          <p class="text-[12px] leading-relaxed text-ink">{{ angleMeta.hint }}</p>
          <ul class="mt-3 space-y-2">
            <li v-for="tip in sport?.capture.tips ?? []" :key="tip" class="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
              <AppIcon name="check" :size="12" class="mt-0.5 shrink-0 text-lime-text" />
              {{ tip }}
            </li>
          </ul>
        </AppCard>

        <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
          Camera access depends on your browser and permissions. If the preview does not start, allow camera access or
          upload a clip recorded on another device.
        </div>
      </aside>
    </div>
  </div>
</template>
