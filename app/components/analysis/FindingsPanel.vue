<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AnalysisFinding } from '~/types'

const props = defineProps<{ findings: AnalysisFinding[] }>()
const tab = ref<'strength' | 'weakness' | 'recommendation'>('strength')

const tabs = computed(() => [
  { id: 'strength' as const, label: 'Strengths', icon: 'check-circle', count: props.findings.filter((f) => f.type === 'strength').length },
  { id: 'weakness' as const, label: 'Weaknesses', icon: 'alert-triangle', count: props.findings.filter((f) => f.type === 'weakness').length },
  { id: 'recommendation' as const, label: 'Actions', icon: 'target', count: props.findings.filter((f) => f.type === 'recommendation').length }
])

const list = computed(() => props.findings.filter((finding) => finding.type === tab.value))

const impactMeta: Record<string, string> = {
  high: 'border-negative/25 bg-negative/10 text-negative',
  medium: 'border-warning/25 bg-warning/10 text-warning',
  low: 'border-line bg-surface-2 text-subtle'
}

const tone: Record<string, string> = {
  strength: 'text-positive',
  weakness: 'text-warning',
  recommendation: 'text-lime-text'
}
</script>

<template>
  <div>
    <div class="no-scrollbar flex gap-1 rounded-full border border-line bg-surface-2 p-1">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition"
        :class="tab === item.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
        :aria-pressed="tab === item.id"
        @click="tab = item.id"
      >
        <AppIcon :name="item.icon" :size="12" />
        {{ item.label }}
        <span class="rounded-full px-1 text-[9px]" :class="tab === item.id ? 'bg-[#0A0D0F]/10' : 'bg-surface-3 text-subtle'">
          {{ item.count }}
        </span>
      </button>
    </div>

    <AppEmptyState v-if="!list.length" compact icon="info" title="Nothing here yet" description="This section will populate once the analysis engine returns findings." />

    <ul v-else class="mt-3 space-y-2">
      <li v-for="finding in list" :key="finding.id" class="rounded-xl border border-line bg-surface-2/70 p-3">
        <div class="flex items-start gap-2.5">
          <span class="mt-0.5" :class="tone[finding.type]">
            <AppIcon :name="finding.type === 'strength' ? 'check-circle' : finding.type === 'weakness' ? 'alert-triangle' : 'target'" :size="15" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[12px] font-medium leading-snug text-ink">{{ finding.title }}</p>
            <p class="mt-1 text-[11px] leading-relaxed text-subtle">{{ finding.detail }}</p>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              <span class="rounded-full border px-1.5 py-0.5 text-[9px] font-medium capitalize" :class="impactMeta[finding.impact]">
                {{ finding.impact }} impact
              </span>
              <span class="rounded-full border border-line bg-surface px-1.5 py-0.5 text-[9px] text-subtle">
                {{ finding.confidence }}% confidence
              </span>
              <span v-if="finding.metricId" class="rounded-full border border-line bg-surface px-1.5 py-0.5 text-[9px] text-subtle">
                metric: {{ finding.metricId }}
              </span>
            </div>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
