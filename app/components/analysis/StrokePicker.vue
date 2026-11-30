<script setup lang="ts">
import { computed } from 'vue'
import { getSport } from '~/config/sports'
import type { SportId } from '~/types'

const props = defineProps<{ sportId: SportId }>()
const strokeId = defineModel<string | null>({ default: null })
const strokes = computed(() => getSport(props.sportId)?.strokes ?? [])

const angleLabel: Record<string, string> = {
  side: 'Side angle',
  'rear-quarter': 'Rear-quarter',
  front: 'Front angle'
}
</script>

<template>
  <div role="radiogroup" aria-label="Choose a stroke" class="grid grid-cols-2 gap-2 sm:grid-cols-3">
    <button
      v-for="item in strokes"
      :key="item.id"
      type="button"
      role="radio"
      :aria-checked="strokeId === item.id"
      class="rounded-xl border p-3 text-left transition duration-200"
      :class="
        strokeId === item.id
          ? 'border-lime/55 bg-lime-soft/50'
          : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2'
      "
      @click="strokeId = item.id"
    >
      <div class="flex items-start justify-between gap-2">
        <span class="text-[13px] font-semibold" :class="strokeId === item.id ? 'text-lime-text' : 'text-ink'">
          {{ item.name }}
        </span>
        <span
          class="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border"
          :class="strokeId === item.id ? 'border-lime bg-lime text-[#0A0D0F]' : 'border-line-strong'"
          aria-hidden="true"
        >
          <AppIcon v-if="strokeId === item.id" name="check" :size="10" :stroke-width="3.5" />
        </span>
      </div>
      <p class="mt-1 text-[11px] leading-relaxed text-subtle">{{ item.description }}</p>
      <p class="mt-2 inline-flex items-center gap-1 text-[10px] text-subtle">
        <AppIcon name="camera" :size="10" />
        {{ angleLabel[item.recommendedAngle] }}
      </p>
    </button>
  </div>
</template>
