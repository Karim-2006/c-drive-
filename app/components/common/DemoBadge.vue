<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    hint?: string
    compact?: boolean
  }>(),
  {
    label: 'Demo data',
    hint: 'Demonstration values for interface review. Not produced by the analysis engine.'
  }
)
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full border border-warning/25 bg-warning/10 px-2 py-0.5 text-2xs font-medium text-warning"
    :title="hint"
    :aria-label="`${label}: ${hint}`"
  >
    <span class="h-1.5 w-1.5 rounded-full bg-warning/80" aria-hidden="true" />
    {{ label }}
  </span>
</template>
