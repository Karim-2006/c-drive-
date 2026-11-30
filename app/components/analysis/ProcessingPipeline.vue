<script setup lang="ts">
import type { ProcessingStage } from '~/types'

const props = withDefaults(
  defineProps<{
    stages: ProcessingStage[]
    activeIndex: number
    status: 'idle' | 'running' | 'completed' | 'failed' | 'cancelled'
  }>(),
  { status: 'running' }
)

function stateFor(index: number): 'done' | 'active' | 'pending' | 'failed' {
  if (props.status === 'completed') return 'done'
  if (props.status === 'failed' && index === props.activeIndex) return 'failed'
  if (index < props.activeIndex) return 'done'
  if (index === props.activeIndex) return 'active'
  return 'pending'
}

const total = computed(() => props.stages.length)
const done = computed(() => props.stages.filter((_, index) => index < props.activeIndex).length)
</script>

<template>
  <div>
    <div class="mb-3 flex items-center justify-between text-[11px] text-subtle">
      <span>Stage {{ Math.min(activeIndex + 1, total) }} of {{ total }}</span>
      <span>{{ done }} completed</span>
    </div>
    <ol class="space-y-0">
      <li v-for="(stage, index) in stages" :key="stage.id" class="relative flex gap-3 pb-4 last:pb-0">
        <div class="relative flex flex-col items-center">
          <span
            class="relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-semibold transition duration-300"
            :class="[
              stateFor(index) === 'done' && 'border-lime/50 bg-lime text-[#0A0D0F]',
              stateFor(index) === 'active' && 'border-lime/60 bg-lime-soft text-lime-text',
              stateFor(index) === 'pending' && 'border-line bg-surface-2 text-subtle',
              stateFor(index) === 'failed' && 'border-negative/50 bg-negative/15 text-negative'
            ]"
          >
            <template v-if="stateFor(index) === 'done'">
              <AppIcon name="check" :size="13" :stroke-width="3" />
            </template>
            <template v-else-if="stateFor(index) === 'active'">
              <AppIcon name="loader" :size="13" class="animate-spin" />
            </template>
            <template v-else-if="stateFor(index) === 'failed'">
              <AppIcon name="x" :size="13" />
            </template>
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span
            v-if="index < stages.length - 1"
            class="mt-1 w-px flex-1"
            :class="index < activeIndex ? 'bg-lime/40' : 'bg-line'"
            aria-hidden="true"
          />
        </div>
        <div class="min-w-0 flex-1 pt-0.5">
          <div class="flex flex-wrap items-center gap-2">
            <p
              class="text-[13px] font-medium"
              :class="stateFor(index) === 'active' ? 'text-lime-text' : stateFor(index) === 'pending' ? 'text-subtle' : 'text-ink'"
            >
              {{ stage.label }}
            </p>
            <span v-if="stateFor(index) === 'active'" class="flex items-end gap-0.5" aria-hidden="true">
              <span v-for="bar in 3" :key="bar" class="h-2 w-0.5 origin-bottom rounded-full bg-lime animate-bar-bounce" :style="{ animationDelay: `${bar * 120}ms` }" />
            </span>
          </div>
          <p class="mt-0.5 text-[11px] leading-relaxed" :class="stateFor(index) === 'pending' ? 'text-subtle/70' : 'text-subtle'">
            {{ stage.description }}
          </p>
        </div>
      </li>
    </ol>
  </div>
</template>
