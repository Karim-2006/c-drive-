<script setup lang="ts">
import { computed } from 'vue'
import { initials as toInitials } from '~/utils/format'

const props = withDefaults(
  defineProps<{
    name?: string
    src?: string | null
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    ring?: boolean
    status?: 'online' | 'none'
  }>(),
  { size: 'md', ring: false, status: 'none' }
)

const dimensions: Record<string, string> = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl'
}

const label = computed(() => toInitials(props.name || 'Rally Coach'))
</script>

<template>
  <span
    class="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-3 font-semibold uppercase tracking-wide text-muted"
    :class="[dimensions[size], ring && 'ring-2 ring-lime/50 ring-offset-2 ring-offset-bg']"
    :aria-label="name"
    role="img"
  >
    <img v-if="src" :src="src" :alt="name || 'Avatar'" class="h-full w-full object-cover" loading="lazy" />
    <span v-else>{{ label }}</span>
    <span
      v-if="status === 'online'"
      class="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-bg bg-positive"
      aria-hidden="true"
    />
  </span>
</template>
