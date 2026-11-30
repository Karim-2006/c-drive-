<script setup lang="ts">
withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
const { mode, nextIcon, label, toggle } = useTheme()
</script>

<template>
  <button
    type="button"
    class="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-xs font-medium text-muted transition hover:border-line-strong hover:text-ink"
    :aria-label="`Theme: ${label}. Switch appearance`"
    :title="`Appearance: ${label}`"
    @click="toggle"
  >
    <AppIcon :name="nextIcon" :size="15" />
    <span v-if="!compact">{{ label }}</span>
  </button>
</template>
