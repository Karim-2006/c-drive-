<script setup lang="ts">
import { computed } from 'vue'
import { resolveIcon } from '~/config/icons'

const props = withDefaults(
  defineProps<{
    name: string
    size?: number | string
    strokeWidth?: number
    class?: string | string[] | Record<string, boolean | undefined>
    label?: string
  }>(),
  { size: 20, strokeWidth: 1.75, class: '', label: '' }
)

const icon = computed(() => resolveIcon(props.name))
const pixels = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
</script>

<template>
  <component
    :is="icon"
    v-if="icon"
    :size="pixels"
    :stroke-width="strokeWidth"
    :class="['shrink-0', props.class]"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label || undefined"
    :role="label ? 'img' : undefined"
  />
  <span v-else class="inline-block" :style="{ width: pixels, height: pixels }" aria-hidden="true" />
</template>
