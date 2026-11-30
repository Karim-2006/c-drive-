<script setup lang="ts">
import { computed } from 'vue'
import type { StrokePhase } from '~/types'

const props = withDefaults(
  defineProps<{
    phases: StrokePhase[]
    /** Racket head speed label, e.g. "118 km/h" */
    speed?: string
    /** Contact point description */
    contact?: string
  }>(),
  { speed: '—', contact: 'Contact in front of the lead hip' }
)

const contactPhase = computed(
  () => props.phases.find((phase) => phase.key === 'contact') ?? props.phases[Math.min(3, props.phases.length - 1)]
)

/** The three labelled stops on the illustrative swing arc. */
const stops = computed(() => [
  { id: 'low', label: 'Backswing', x: 46, y: 128, tone: '#7CE7FF' },
  { id: 'contact', label: 'Contact', x: 168, y: 74, tone: '#D4FF54' },
  { id: 'high', label: 'Follow-through', x: 276, y: 36, tone: '#FFD166' }
])
</script>

<template>
  <div class="relative overflow-hidden rounded-xl border border-line bg-surface-2">
    <div class="absolute inset-0 bg-grid bg-[length:22px_22px] opacity-30" aria-hidden="true" />
    <div class="absolute inset-0 bg-gradient-to-t from-surface-2 via-transparent to-transparent" aria-hidden="true" />

    <svg viewBox="0 0 320 170" class="relative block h-auto w-full" role="img" aria-label="Illustrative racket-head trajectory from backswing through contact to follow-through">
      <defs>
        <linearGradient id="rc-trail" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#7CE7FF" stop-opacity="0.35" />
          <stop offset="45%" stop-color="#D4FF54" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#FFD166" stop-opacity="0.85" />
        </linearGradient>
        <filter id="rc-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <!-- Ground line -->
      <line x1="16" y1="140" x2="304" y2="140" stroke="#2D3841" stroke-width="1" stroke-dasharray="3 4" />

      <!-- Trail -->
      <path
        d="M40 132 C 66 128, 92 118, 116 104 S 154 84, 172 70 C 200 50, 236 40, 280 30"
        fill="none"
        stroke="url(#rc-trail)"
        stroke-width="3.4"
        stroke-linecap="round"
        filter="url(#rc-glow)"
        class="rc-trail-path"
      />
      <path
        d="M40 132 C 66 128, 92 118, 116 104 S 154 84, 172 70 C 200 50, 236 40, 280 30"
        fill="none"
        stroke="#D4FF54"
        stroke-width="1"
        stroke-linecap="round"
        stroke-dasharray="2 7"
        opacity="0.5"
      />

      <!-- Stops -->
      <g v-for="stop in stops" :key="stop.id">
        <circle :cx="stop.x" :cy="stop.y" r="8" :fill="stop.tone" opacity="0.16" />
        <circle :cx="stop.x" :cy="stop.y" r="3.6" :fill="stop.tone" />
        <circle :cx="stop.x" :cy="stop.y" r="3.6" fill="none" :stroke="stop.tone" stroke-width="1" opacity="0.5">
          <animate attributeName="r" values="3.6;9;3.6" dur="2.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <text
          :x="stop.x"
          :y="stop.y - 16"
          :fill="stop.tone"
          font-size="7.5"
          font-family="Inter, sans-serif"
          text-anchor="middle"
          letter-spacing="0.08em"
        >
          {{ stop.label.toUpperCase() }}
        </text>
      </g>

      <!-- Direction arrow -->
      <path d="M296 22 l7 6 -9 3" fill="none" stroke="#FFD166" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>

    <div class="relative flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-subtle">
        <span class="inline-flex items-center gap-1">
          <AppIcon name="gauge" :size="11" class="text-lime-text" />
          Racket head: <span class="text-ink">{{ speed }}</span>
        </span>
        <span class="inline-flex items-center gap-1">
          <AppIcon name="target" :size="11" class="text-lime-text" />
          {{ contactPhase?.label ?? 'Contact' }} at {{ typeof contactPhase?.startMs === 'number' ? `${(contactPhase.startMs / 1000).toFixed(2)}s` : '—' }}
        </span>
      </div>
      <span class="rounded-full border border-line bg-surface px-2 py-0.5 text-[9px] uppercase tracking-wider text-subtle">
        Illustrative
      </span>
    </div>
    <p class="relative border-t border-line px-3 py-1.5 text-[10px] text-subtle">{{ contact }}</p>
  </div>
</template>

<style scoped>
.rc-trail-path {
  stroke-dasharray: 360;
  stroke-dashoffset: 360;
  animation: rc-draw 1.6s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards;
}
@keyframes rc-draw {
  to {
    stroke-dashoffset: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .rc-trail-path {
    animation: none;
    stroke-dashoffset: 0;
  }
}
</style>
