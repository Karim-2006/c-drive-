<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    value: number
    max?: number
    suffix?: string
    tone?: 'lime' | 'info' | 'warning' | 'negative'
    size?: 'sm' | 'md'
    hint?: string
  }>(),
  { max: 100, tone: 'lime', size: 'md', suffix: '' }
)

const percent = computed(() => Math.max(0, Math.min(100, (props.value / props.max) * 100)))
const tones: Record<string, string> = {
  lime: 'bg-lime',
  info: 'bg-info',
  warning: 'bg-warning',
  negative: 'bg-negative'
}
</script>

<template>
  <div>
    <div class="mb-1.5 flex items-baseline justify-between gap-2">
      <span class="truncate text-[13px] text-muted">{{ label }}</span>
      <span class="shrink-0 text-[13px] font-medium tabular-nums text-ink">{{ value }}{{ suffix }}</span>
    </div>
    <div class="overflow-hidden rounded-full bg-surface-3" :class="size === 'sm' ? 'h-1.5' : 'h-2'">
      <div
        class="h-full rounded-full transition-[width] duration-700 ease-smooth"
        :class="tones[tone]"
        :style="{ width: `${percent}%` }"
        role="progressbar"
        :aria-valuenow="value"
        aria-valuemin="0"
        :aria-valuemax="max"
        :aria-label="label"
      />
    </div>
    <p v-if="hint" class="mt-1 text-2xs text-subtle">{{ hint }}</p>
  </div>
</template>
