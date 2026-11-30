<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { PoseFrame, StrokePhase } from '~/types'
import { formatDuration, formatTimecode } from '~/utils/format'

const props = withDefaults(
  defineProps<{
    src?: string | null
    poster?: string | null
    durationMs?: number
    phases?: StrokePhase[]
    poseFrames?: PoseFrame[]
    flaggedFrames?: number[]
    fps?: number
    label?: string
    showPoseDefault?: boolean
    emptyMessage?: string
  }>(),
  {
    src: null,
    poster: null,
    durationMs: 0,
    phases: () => [],
    poseFrames: () => [],
    flaggedFrames: () => [],
    fps: 60,
    label: 'Analysis clip',
    showPoseDefault: true,
    emptyMessage: 'No video is attached to this demonstration report.'
  }
)

const video = ref<HTMLVideoElement | null>(null)
const container = ref<HTMLDivElement | null>(null)
const playing = ref(false)
const muted = ref(true)
const showPose = ref(props.showPoseDefault)
const rate = ref(1)
const currentMs = ref(0)
const mediaDurationMs = ref(props.durationMs)
const fullscreen = ref(false)

const duration = computed(() => mediaDurationMs.value || props.durationMs)
const progress = computed(() => (duration.value ? currentMs.value / duration.value : 0))
const activePhase = computed(() => {
  const list = props.phases
  if (!list.length) return null
  return list.find((phase) => currentMs.value >= phase.startMs && currentMs.value <= phase.endMs) ?? list[list.length - 1]
})
const frameMs = computed(() => 1000 / (props.fps || 60))
const timecode = computed(() => formatTimecode(currentMs.value, props.fps))

function togglePlay() {
  const element = video.value
  if (!element) return
  if (element.paused) {
    void element.play().catch(() => undefined)
  } else {
    element.pause()
  }
}

function onTimeUpdate() {
  if (!video.value) return
  currentMs.value = Math.round(video.value.currentTime * 1000)
}

function onLoaded() {
  if (video.value && Number.isFinite(video.value.duration)) {
    mediaDurationMs.value = Math.round(video.value.duration * 1000)
  }
}

function seekTo(ms: number) {
  const clamped = Math.max(0, Math.min(duration.value, ms))
  currentMs.value = clamped
  if (video.value) video.value.currentTime = clamped / 1000
}

function onScrub(event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  seekTo((value / 1000) * duration.value)
}

function stepFrame(direction: 1 | -1) {
  if (video.value) video.value.pause()
  seekTo(currentMs.value + direction * frameMs.value)
}

function cycleRate() {
  const rates = [1, 0.5, 0.25]
  const index = rates.indexOf(rate.value)
  rate.value = rates[(index + 1) % rates.length] ?? 1
  if (video.value) video.value.playbackRate = rate.value
}

function toggleMute() {
  muted.value = !muted.value
  if (video.value) video.value.muted = muted.value
}

async function toggleFullscreen() {
  if (!container.value) return
  try {
    if (!document.fullscreenElement) {
      await container.value.requestFullscreen()
      fullscreen.value = true
    } else {
      await document.exitFullscreen()
      fullscreen.value = false
    }
  } catch {
    fullscreen.value = false
  }
}

function onFullscreenChange() {
  fullscreen.value = Boolean(document.fullscreenElement)
}

if (import.meta.client) {
  document.addEventListener('fullscreenchange', onFullscreenChange)
}
onBeforeUnmount(() => {
  if (import.meta.client) document.removeEventListener('fullscreenchange', onFullscreenChange)
})

defineExpose({ seekTo, togglePlay })

const phaseTone = (score: number) => (score > 80 ? 'bg-lime/70' : score > 65 ? 'bg-info/60' : 'bg-warning/60')
</script>

<template>
  <div ref="container" class="overflow-hidden rounded-2xl border border-line bg-[#050708]">
    <div class="relative aspect-video w-full">
      <video
        v-if="src"
        ref="video"
        :src="src"
        :poster="poster ?? undefined"
        class="h-full w-full object-contain"
        playsinline
        muted
        preload="metadata"
        @timeupdate="onTimeUpdate"
        @loadedmetadata="onLoaded"
        @play="playing = true"
        @pause="playing = false"
        @click="togglePlay"
      />

      <div v-else class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#070a0c] px-6 text-center">
        <div v-if="poster" class="absolute inset-0 opacity-25">
          <img :src="poster" alt="" class="h-full w-full object-cover" loading="lazy" />
        </div>
        <div class="absolute inset-0 bg-grid-fade bg-grid opacity-20" aria-hidden="true" />
        <div class="relative flex flex-col items-center gap-2">
          <span class="grid h-12 w-12 place-items-center rounded-full border border-lime/30 bg-lime-soft text-lime-text">
            <AppIcon name="film" :size="22" />
          </span>
          <p class="max-w-xs text-[12px] leading-relaxed text-muted">{{ emptyMessage }}</p>
          <p class="text-[10px] text-subtle">Phase timeline and pose overlay preview remain available below.</p>
        </div>
      </div>

      <!-- Pose overlay -->
      <div v-if="showPose && src && poseFrames.length" class="pointer-events-none absolute inset-0">
        <PoseSkeleton :frames="poseFrames" :progress="progress" />
      </div>

      <!-- Play overlay -->
      <button
        v-if="src"
        type="button"
        class="absolute inset-0 grid place-items-center bg-black/0 transition hover:bg-black/10"
        :aria-label="playing ? 'Pause video' : 'Play video'"
        @click="togglePlay"
      >
        <span
          v-if="!playing"
          class="grid h-14 w-14 place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur transition hover:scale-105"
        >
          <AppIcon name="play" :size="22" class="ml-0.5" />
        </span>
      </button>

      <!-- HUD -->
      <div class="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/60 to-transparent p-3">
        <div class="flex flex-col gap-1">
          <span class="rounded-full border border-white/10 bg-black/50 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-white/75">
            {{ label }}
          </span>
          <span v-if="activePhase" class="rounded-full border border-lime/25 bg-black/50 px-2 py-0.5 text-[9px] font-medium text-lime">
            {{ activePhase.label }}
          </span>
        </div>
        <span v-if="poseFrames.length" class="pointer-events-auto rounded-full border border-white/10 bg-black/50 px-2 py-1 text-[9px] text-white/60">
          Pose overlay: demo
        </span>
      </div>

      <!-- Controls -->
      <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-2.5 pb-2 pt-8 sm:px-3">
        <input
          type="range"
          class="rc-range w-full"
          min="0"
          max="1000"
          step="1"
          :value="Math.round(progress * 1000)"
          :disabled="!src"
          aria-label="Seek video"
          @input="onScrub"
        />

        <div class="mt-1.5 flex items-center justify-between gap-1">
          <div class="flex items-center gap-0.5">
            <button type="button" class="grid h-8 w-8 place-items-center rounded-full text-white/85 transition hover:bg-white/10 disabled:opacity-40" :disabled="!src" :aria-label="playing ? 'Pause' : 'Play'" @click="togglePlay">
              <AppIcon :name="playing ? 'pause' : 'play'" :size="15" />
            </button>
            <button type="button" class="grid h-8 w-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 disabled:opacity-40" :disabled="!src" aria-label="Previous frame" @click="stepFrame(-1)">
              <AppIcon name="chevron-left" :size="15" />
            </button>
            <button type="button" class="grid h-8 w-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 disabled:opacity-40" :disabled="!src" aria-label="Next frame" @click="stepFrame(1)">
              <AppIcon name="chevron-right" :size="15" />
            </button>
            <button type="button" class="grid h-8 w-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 disabled:opacity-40" :disabled="!src" :aria-label="muted ? 'Unmute' : 'Mute'" @click="toggleMute">
              <AppIcon name="volume" :size="14" :class="!muted ? 'text-lime' : ''" />
            </button>
          </div>

          <div class="flex items-center gap-1">
            <span class="px-1 font-mono text-[10px] tabular-nums text-white/70">{{ timecode }} / {{ formatDuration(duration) }}</span>
            <button type="button" class="rounded-full border border-white/15 px-2 py-1 text-[10px] font-medium text-white/80 transition hover:bg-white/10 disabled:opacity-40" :disabled="!src" aria-label="Change playback speed" @click="cycleRate">
              {{ rate }}×
            </button>
            <button
              v-if="poseFrames.length"
              type="button"
              class="rounded-full border px-2 py-1 text-[10px] font-medium transition"
              :class="showPose ? 'border-lime/50 bg-lime/15 text-lime' : 'border-white/15 text-white/70 hover:bg-white/10'"
              :aria-pressed="showPose"
              @click="showPose = !showPose"
            >
              Pose
            </button>
            <button type="button" class="grid h-8 w-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10" :aria-label="fullscreen ? 'Exit fullscreen' : 'Fullscreen'" @click="toggleFullscreen">
              <AppIcon name="maximize" :size="14" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Phase timeline -->
    <div v-if="phases.length" class="border-t border-line px-3 py-2.5">
      <div class="flex items-center justify-between">
        <p class="text-[10px] uppercase tracking-[0.12em] text-subtle">Stroke phases</p>
        <p class="text-[10px] text-subtle">{{ phases.length }} phases · click to seek</p>
      </div>
      <div class="mt-1.5 flex h-7 gap-0.5 overflow-hidden rounded-lg">
        <button
          v-for="phase in phases"
          :key="phase.key"
          type="button"
          class="group relative flex-1 transition hover:brightness-125"
          :style="{ flexGrow: (phase.endMs - phase.startMs) / 1000 }"
          :aria-label="`Seek to ${phase.label}`"
          :title="`${phase.label} · score ${phase.score}`"
          @click="seekTo(phase.startMs)"
        >
          <span class="block h-full w-full" :class="phaseTone(phase.score)" />
          <span class="pointer-events-none absolute inset-0 flex items-center justify-center px-0.5 text-[8px] font-medium text-black/70">
            {{ phase.label.split(' ')[0] }}
          </span>
        </button>
      </div>
      <div class="mt-1 flex items-center justify-between text-[9px] text-subtle">
        <span>{{ formatDuration(0) }}</span>
        <span v-if="flaggedFrames.length" class="inline-flex items-center gap-1 text-warning">
          <span class="h-1.5 w-1.5 rounded-full bg-warning" />
          {{ flaggedFrames.length }} flagged frame{{ flaggedFrames.length > 1 ? 's' : '' }}
        </span>
        <span>{{ formatDuration(duration) }}</span>
      </div>
    </div>
  </div>
</template>
