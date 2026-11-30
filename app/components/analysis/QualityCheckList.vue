<script setup lang="ts">
import { computed, ref } from 'vue'
import type { QualityCheckResult } from '~/types'
import { useCaptureQuality } from '~/composables/useAnalysis'

const props = defineProps<{ checks: QualityCheckResult[] }>()

const showPreview = ref(false)
const { previewStates, verdict } = useCaptureQuality()

const meta: Record<string, { icon: string; tone: string; ring: string }> = {
  pass: { icon: 'check-circle', tone: 'text-positive', ring: 'border-positive/25 bg-positive/10' },
  warning: { icon: 'alert-triangle', tone: 'text-warning', ring: 'border-warning/25 bg-warning/10' },
  fail: { icon: 'x-circle', tone: 'text-negative', ring: 'border-negative/25 bg-negative/10' },
  pending: { icon: 'clock', tone: 'text-subtle', ring: 'border-line bg-surface-2' }
}

const state = computed(() => verdict(props.checks))
const stateMeta = computed(() => {
  if (state.value === 'blocked') return { label: 'Fix before analyzing', tone: 'border-negative/30 bg-negative/10 text-negative', icon: 'x-circle' }
  if (state.value === 'review') return { label: 'Review before analyzing', tone: 'border-warning/30 bg-warning/10 text-warning', icon: 'alert-triangle' }
  return { label: 'Capture looks good', tone: 'border-positive/30 bg-positive/10 text-positive', icon: 'check-circle' }
})

const list = computed(() => (showPreview.value ? previewStates : props.checks))
</script>

<template>
  <div class="rc-card p-4 sm:p-5">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-[15px] font-semibold text-ink">Capture quality</h2>
        <p class="text-[11px] text-subtle">Local checks · engine checks pending</p>
      </div>
      <button
        type="button"
        class="rounded-full border border-line px-2 py-1 text-[10px] font-medium text-muted transition hover:text-ink"
        :aria-pressed="showPreview"
        @click="showPreview = !showPreview"
      >
        {{ showPreview ? 'Hide preview' : 'Preview states' }}
      </button>
    </div>

    <div class="mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5" :class="showPreview ? 'border-line bg-surface-2 text-muted' : stateMeta.tone">
      <AppIcon :name="showPreview ? 'info' : stateMeta.icon" :size="15" class="mt-0.5 shrink-0" />
      <div class="min-w-0">
        <p class="text-[12px] font-medium">
          {{ showPreview ? 'Engine state preview' : stateMeta.label }}
        </p>
        <p class="mt-0.5 text-[10px] leading-relaxed opacity-90">
          {{
            showPreview
              ? 'Example states the capture-quality engine will return. These are interface previews only.'
              : 'Resolution and clip length are measured locally. Lighting, sharpness, framing, stability and angle need the quality engine.'
          }}
        </p>
      </div>
    </div>

    <ul class="mt-3 space-y-2">
      <li v-for="check in list" :key="check.id" class="flex items-start gap-2.5 rounded-lg border border-line bg-surface-2/60 px-2.5 py-2">
        <span class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border" :class="meta[check.severity]?.ring">
          <AppIcon :name="meta[check.severity]?.icon ?? 'info'" :size="12" :class="meta[check.severity]?.tone" />
        </span>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <p class="text-[12px] font-medium text-ink">{{ check.title }}</p>
            <AppBadge v-if="check.severity === 'pending'" variant="outline">Pending</AppBadge>
            <AppBadge v-else-if="check.severity === 'fail'" variant="negative">Action needed</AppBadge>
          </div>
          <p class="mt-0.5 text-[10px] leading-relaxed text-subtle">{{ check.detail }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>
