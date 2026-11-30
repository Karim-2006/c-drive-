<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    value: string | number
    suffix?: string
    hint?: string
    icon?: string
    delta?: number | null
    deltaLabel?: string
    to?: string
    tone?: 'default' | 'lime'
  }>(),
  { tone: 'default', delta: null }
)

const numericValue = computed(() => (typeof props.value === 'number' ? props.value : null))
const animated = numericValue.value !== null ? useCountUp(() => numericValue.value ?? 0) : null
const displayValue = computed(() => (animated && numericValue.value !== null ? animated.value : props.value))
</script>

<template>
  <component
    :is="to ? 'NuxtLink' : 'div'"
    :to="to"
    class="rc-card group relative overflow-hidden p-4"
    :class="to ? 'transition duration-300 hover:border-line-strong hover:shadow-lift' : ''"
  >
    <div class="flex items-start justify-between gap-2">
      <p class="text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">{{ label }}</p>
      <span
        v-if="icon"
        class="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface-2 text-muted transition group-hover:text-lime-text"
      >
        <AppIcon :name="icon" :size="15" />
      </span>
    </div>
    <div class="mt-2.5 flex items-baseline gap-1">
      <span class="font-display text-2xl font-semibold leading-none tracking-tight text-ink sm:text-[28px]">
        {{ displayValue }}
      </span>
      <span v-if="suffix" class="text-sm font-medium text-subtle">{{ suffix }}</span>
    </div>
    <div class="mt-2 flex items-center gap-2">
      <span
        v-if="delta !== null && delta !== undefined"
        class="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium"
        :class="delta >= 0 ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'"
      >
        <AppIcon :name="delta >= 0 ? 'arrow-up' : 'arrow-down'" :size="10" />
        {{ Math.abs(delta) }}%
      </span>
      <span class="truncate text-[11px] text-subtle">{{ hint || deltaLabel }}</span>
    </div>
  </component>
</template>
