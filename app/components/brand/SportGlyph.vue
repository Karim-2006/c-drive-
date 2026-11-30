<script setup lang="ts">
import { computed } from 'vue'
import type { SportIconKey } from '~/types'

const props = withDefaults(defineProps<{ sport: SportIconKey | string; size?: number; strokeWidth?: number }>(), {
  size: 22,
  strokeWidth: 1.6
})

const key = computed(() => props.sport)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="key === 'tennis'">
      <circle cx="12" cy="12" r="8.4" />
      <path d="M5.2 5.6c3.4 1.5 5.5 4.2 5.6 7.6.1 2.7-.9 5-2.7 6.8" />
      <path d="M18.9 5.5c-3.4 1.6-5.3 4.3-5.4 7.7-.1 2.6 1 4.8 2.8 6.5" />
    </template>
    <template v-else-if="key === 'badminton'">
      <path d="M9.6 14.4 6 18l-1.6-1.6 3.6-3.6" />
      <path d="M9.9 8.4l5.7-5.7 4.7 4.7-5.7 5.7a3.4 3.4 0 0 1-4.7-4.7Z" />
      <path d="M12.4 10.9 9.6 14.4" />
      <path d="M14.6 6.2l3.1 3.1M12.2 8.6l3.1 3.1" />
    </template>
    <template v-else-if="key === 'table-tennis'">
      <circle cx="11" cy="10" r="6.2" />
      <path d="M6.4 14.5 3.6 18.9a1.6 1.6 0 0 0 2.6 1.8l3.7-5.4" />
      <circle cx="18.6" cy="17.4" r="1.9" />
    </template>
    <template v-else-if="key === 'pickleball'">
      <path d="M12.4 3.4c3.6 0 6.3 2.7 6.3 6.3 0 3.2-2.2 5.6-5 6.1v2.4a1.6 1.6 0 0 1-3.2 0v-2.4c-2.8-.6-4.9-3-4.9-6.1 0-3.6 2.7-6.3 6.8-6.3Z" />
      <circle cx="10.6" cy="7.6" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="14.2" cy="7.9" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="12.3" cy="10.9" r="0.7" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="key === 'squash'">
      <ellipse cx="10.4" cy="9.6" rx="4.8" ry="6" transform="rotate(-24 10.4 9.6)" />
      <path d="M13.2 13.6 18.6 20a1.5 1.5 0 0 1-2.3 1.9l-5.1-6.6" />
      <path d="M8 6.2 9.4 12M11.2 5.4l1.4 5.8M14.2 6.6l-1.2 4.8" opacity="0.55" />
    </template>
    <template v-else>
      <circle cx="12" cy="12" r="8" />
    </template>
  </svg>
</template>
