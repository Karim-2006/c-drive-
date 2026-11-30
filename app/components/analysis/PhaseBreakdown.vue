<script setup lang="ts">
import type { StrokePhase } from '~/types'
import { formatDuration } from '~/utils/format'

defineProps<{ phases: StrokePhase[]; activeKey?: string | null }>()
defineEmits<{ (event: 'seek', ms: number): void }>()

const tone = (score: number) => (score >= 80 ? 'lime' : score >= 65 ? 'info' : 'warning')
const dotClass: Record<string, string> = {
  lime: 'bg-lime',
  info: 'bg-info',
  warning: 'bg-warning'
}
</script>

<template>
  <ul class="space-y-2">
    <li v-for="phase in phases" :key="phase.key">
      <button
        type="button"
        class="w-full rounded-xl border px-3 py-2.5 text-left transition"
        :class="activeKey === phase.key ? 'border-lime/40 bg-lime-soft/30' : 'border-line bg-surface-2/50 hover:border-line-strong'"
        @click="$emit('seek', phase.startMs)"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex min-w-0 items-center gap-2">
            <span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="dotClass[tone(phase.score)]" />
            <p class="truncate text-[12px] font-medium text-ink">{{ phase.label }}</p>
            <span v-if="phase.flaggedFrames.length" class="rounded-full border border-warning/30 bg-warning/10 px-1.5 py-0.5 text-[9px] text-warning">
              review
            </span>
          </div>
          <span class="shrink-0 font-mono text-[10px] text-subtle">{{ formatDuration(phase.startMs) }}–{{ formatDuration(phase.endMs) }}</span>
        </div>
        <div class="mt-1.5 flex items-center gap-2">
          <div class="h-1 flex-1 overflow-hidden rounded-full bg-surface-3">
            <div class="h-full rounded-full" :class="dotClass[tone(phase.score)]" :style="{ width: `${phase.score}%` }" />
          </div>
          <span class="w-7 shrink-0 text-right text-[10px] font-semibold text-ink">{{ phase.score }}</span>
        </div>
        <p class="mt-1.5 text-[10px] leading-relaxed text-subtle">{{ phase.note }}</p>
      </button>
    </li>
  </ul>
</template>
