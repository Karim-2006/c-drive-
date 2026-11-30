<script setup lang="ts">
import { computed, nextTick, onMounted } from 'vue'
import { formatDuration } from '~/utils/format'

const props = withDefaults(defineProps<{ autoStart?: boolean }>(), { autoStart: true })

const emit = defineEmits<{ (event: 'recorded', payload: { blob: Blob; durationMs: number }): void }>()

const {
  videoEl,
  stream,
  state,
  error,
  elapsed,
  facing,
  isSupported,
  isRecording,
  startCamera,
  switchCamera,
  startRecording,
  stopRecording,
  stopStream
} = useCameraRecorder()

const hasStream = computed(() => state.value === 'ready' || state.value === 'recording')

onMounted(async () => {
  if (!props.autoStart) return
  await startCamera()
  await nextTick()
  if (videoEl.value && stream.value) {
    videoEl.value.srcObject = stream.value
    void videoEl.value.play().catch(() => undefined)
  }
})

async function finish() {
  const result = await stopRecording()
  if (!result) return
  emit('recorded', { blob: result.blob, durationMs: result.durationMs })
  stopStream()
}

defineExpose({ finish })
</script>

<template>
  <div class="space-y-3">
    <div class="relative overflow-hidden rounded-2xl border border-line bg-black">
      <div class="relative aspect-[3/4] w-full sm:aspect-video">
        <video
          ref="videoEl"
          class="h-full w-full object-cover"
          muted
          playsinline
          :class="hasStream ? 'opacity-100' : 'opacity-30'"
          aria-label="Camera preview"
        />

        <!-- Framing guide overlay -->
        <div class="pointer-events-none absolute inset-0" aria-hidden="true">
          <div class="absolute inset-x-6 top-8 bottom-10 rounded-xl border border-lime/30" />
          <div class="absolute left-1/2 top-8 bottom-10 w-px -translate-x-1/2 bg-lime/15" />
          <div class="absolute left-6 right-6 top-1/2 h-px -translate-y-1/2 bg-lime/15" />
          <span class="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-lime/25" />
          <div class="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent" />
          <p class="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-medium text-white/80">
            Keep the full body inside the frame
          </p>
        </div>

        <div v-if="!hasStream" class="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
          <AppIcon name="camera" :size="30" class="text-white/40" />
          <p class="text-[12px] text-white/60">
            {{ state === 'requesting' ? 'Requesting camera access…' : 'Camera preview appears here' }}
          </p>
        </div>

        <div v-if="isRecording" class="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-negative/90 px-2.5 py-1">
          <span class="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
          <span class="text-[10px] font-semibold tabular-nums text-white">{{ formatDuration(elapsed) }}</span>
        </div>
      </div>
    </div>

    <div v-if="error" class="flex items-start gap-2 rounded-xl border border-negative/30 bg-negative/10 px-3 py-2.5 text-[11px] leading-relaxed text-negative" role="alert">
      <AppIcon name="alert-circle" :size="14" class="mt-0.5 shrink-0" />
      <span>{{ error }}</span>
    </div>

    <div class="flex flex-wrap items-center justify-center gap-2">
      <template v-if="!hasStream">
        <AppButton :loading="state === 'requesting'" icon="camera" :disabled="!isSupported" @click="startCamera">
          {{ state === 'error' ? 'Try camera again' : 'Enable camera' }}
        </AppButton>
        <AppButton variant="secondary" to="/analyze" icon="upload">Upload instead</AppButton>
      </template>

      <template v-else>
        <AppButton
          v-if="!isRecording"
          icon="play"
          @click="startRecording"
        >
          Start recording
        </AppButton>
        <AppButton v-else variant="danger" icon="square" @click="finish">Stop &amp; use clip</AppButton>

        <AppButton variant="secondary" icon="rotate-cw" :disabled="isRecording" @click="switchCamera">
          {{ facing === 'environment' ? 'Rear camera' : 'Front camera' }}
        </AppButton>
        <AppButton v-if="!isRecording" variant="ghost" icon="x" @click="stopStream">Close camera</AppButton>
      </template>
    </div>

    <p v-if="!isSupported" class="text-center text-[11px] text-warning">
      This browser does not support camera recording. Upload a clip instead.
    </p>
    <p class="text-center text-[10px] text-subtle">
      Recording uses your camera locally. Nothing is sent to a server in this preview.
    </p>
  </div>
</template>
