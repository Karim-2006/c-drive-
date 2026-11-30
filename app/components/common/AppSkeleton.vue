<script setup lang="ts">
withDefaults(defineProps<{ lines?: number; height?: string; rounded?: string }>(), {
  lines: 1,
  height: 'h-4',
  rounded: 'rounded-lg'
})
</script>

<template>
  <div class="space-y-2.5" aria-hidden="true">
    <div
      v-for="line in lines"
      :key="line"
      class="rc-skeleton"
      :class="[height, rounded, line === lines && lines > 1 ? 'w-2/3' : 'w-full']"
    />
  </div>
</template>
