<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'neutral' | 'lime' | 'positive' | 'negative' | 'warning' | 'info' | 'outline'
    size?: 'sm' | 'md'
    icon?: string
    dot?: boolean
    uppercase?: boolean
  }>(),
  { variant: 'neutral', size: 'sm', dot: false, uppercase: false }
)

const styles: Record<string, string> = {
  neutral: 'bg-surface-2 text-muted border-line',
  lime: 'bg-lime-soft text-lime-text border-lime/25',
  positive: 'bg-positive/10 text-positive border-positive/25',
  negative: 'bg-negative/10 text-negative border-negative/25',
  warning: 'bg-warning/10 text-warning border-warning/25',
  info: 'bg-info/10 text-info border-info/25',
  outline: 'bg-transparent text-muted border-line-strong'
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border font-medium leading-none"
    :class="[styles[variant], size === 'sm' ? 'px-2.5 py-1 text-2xs' : 'px-3 py-1.5 text-xs', uppercase && 'uppercase tracking-[0.12em]']"
  >
    <span v-if="dot" class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
    <AppIcon v-if="icon" :name="icon" :size="size === 'sm' ? 12 : 13" />
    <slot />
  </span>
</template>
