<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    angle?: 'side' | 'rear-quarter' | 'front'
    fps?: number
    distance?: [number, number]
    sportName?: string
  }>(),
  { angle: 'side', fps: 60, distance: () => [4, 6] }
)

const mirrored = computed(() => props.angle === 'front')
const rotated = computed(() => props.angle === 'rear-quarter')
</script>

<template>
  <div class="relative overflow-hidden rounded-2xl border border-line bg-[#070a0c]">
    <div class="absolute inset-0 bg-grid-fade bg-grid opacity-30" aria-hidden="true" />
    <div class="absolute inset-0 bg-lime-glow opacity-40" aria-hidden="true" />

    <div class="relative aspect-[4/3] w-full sm:aspect-[16/10]">
      <svg viewBox="0 0 400 300" class="absolute inset-0 h-full w-full" role="img" :aria-label="`Camera framing guide for a ${angle.replace('-', ' ')} angle`">
        <!-- frame -->
        <rect x="26" y="20" width="348" height="260" rx="10" fill="none" stroke="#D4FF54" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="7 6" />
        <g stroke="#D4FF54" stroke-opacity="0.8" stroke-width="2.4" stroke-linecap="round">
          <path d="M26 46V20h26" />
          <path d="M348 20h26v26" />
          <path d="M374 254v26h-26" />
          <path d="M52 280H26v-26" />
        </g>

        <!-- thirds -->
        <g stroke="#ffffff" stroke-opacity="0.06">
          <line x1="142" y1="20" x2="142" y2="280" />
          <line x1="258" y1="20" x2="258" y2="280" />
          <line x1="26" y1="107" x2="374" y2="107" />
          <line x1="26" y1="193" x2="374" y2="193" />
        </g>

        <!-- court ground -->
        <path d="M40 262 L360 262" stroke="#D4FF54" stroke-opacity="0.2" stroke-width="1.4" />
        <path d="M92 262 L150 214 M308 262 L250 214" stroke="#D4FF54" stroke-opacity="0.12" stroke-width="1.2" />

        <!-- player silhouette -->
        <g :transform="mirrored ? 'translate(400,0) scale(-1,1)' : rotated ? 'translate(24,-6) rotate(-8 200 150)' : ''">
          <circle cx="196" cy="86" r="15" fill="#D4FF54" fill-opacity="0.16" stroke="#D4FF54" stroke-opacity="0.75" stroke-width="2" />
          <path d="M196 101 L196 156 M196 156 L176 208 M196 156 L214 208 M196 208 L172 262 M214 208 L236 262" stroke="#D4FF54" stroke-opacity="0.8" stroke-width="2.4" stroke-linecap="round" fill="none" />
          <path d="M196 116 L162 132 M196 116 L232 96" stroke="#D4FF54" stroke-opacity="0.8" stroke-width="2.4" stroke-linecap="round" />
          <path d="M232 96 L266 74" stroke="#ffffff" stroke-opacity="0.55" stroke-width="2.2" stroke-linecap="round" />
          <ellipse cx="278" cy="64" rx="15" ry="19" transform="rotate(-32 278 64)" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.6" />
          <!-- swing arc -->
          <path d="M292 92 C 268 132, 208 150, 160 148" stroke="#D4FF54" stroke-opacity="0.35" stroke-width="1.6" stroke-dasharray="5 5" fill="none" />
        </g>

        <!-- distance marker -->
        <g stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.2">
          <line x1="40" y1="286" x2="360" y2="286" />
          <line x1="40" y1="281" x2="40" y2="291" />
          <line x1="360" y1="281" x2="360" y2="291" />
        </g>
        <text x="200" y="298" text-anchor="middle" fill="#97A2A8" font-size="9" font-family="inherit">
          recommended distance {{ distance[0] }}–{{ distance[1] }} m
        </text>
      </svg>

      <!-- HUD chips -->
      <div class="absolute left-3 top-3 flex flex-col gap-1.5">
        <span class="rounded-full border border-white/10 bg-black/50 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-white/70">
          {{ angle === 'side' ? 'Side angle' : angle === 'rear-quarter' ? 'Rear-quarter' : 'Front angle' }}
        </span>
        <span class="rounded-full border border-white/10 bg-black/50 px-2 py-0.5 text-[9px] font-medium text-white/70">
          {{ fps }} fps
        </span>
      </div>

      <div class="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2 py-0.5">
        <span class="h-1.5 w-1.5 rounded-full bg-lime" />
        <span class="text-[9px] font-medium text-white/70">{{ sportName ?? 'Capture' }}</span>
      </div>

      <!-- scan line -->
      <div class="pointer-events-none absolute inset-x-6 top-0 h-16 animate-scan-line bg-gradient-to-b from-transparent via-lime/10 to-transparent" aria-hidden="true" />
    </div>

    <div class="flex items-center justify-between border-t border-line/70 px-3 py-2 text-[10px] text-subtle">
      <span class="inline-flex items-center gap-1"><AppIcon name="ruler" :size="11" /> Full body in frame</span>
      <span class="inline-flex items-center gap-1"><AppIcon name="aperture" :size="11" /> Lock exposure</span>
      <span class="inline-flex items-center gap-1"><AppIcon name="move" :size="11" /> Keep camera still</span>
    </div>
  </div>
</template>
