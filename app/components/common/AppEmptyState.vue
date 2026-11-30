<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string
    title: string
    description?: string
    compact?: boolean
  }>(),
  { icon: 'sparkles', compact: false }
)
</script>

<template>
  <div class="flex flex-col items-center justify-center text-center" :class="compact ? 'py-8' : 'py-12 sm:py-16'">
    <div class="relative mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface-2 text-lime-text">
      <span class="absolute inset-0 rounded-2xl border border-lime/20" aria-hidden="true" />
      <AppIcon :name="icon" :size="24" />
    </div>
    <h3 class="text-base font-semibold text-ink">{{ title }}</h3>
    <p v-if="description" class="mt-1.5 max-w-xs text-sm leading-relaxed text-muted">{{ description }}</p>
    <div v-if="$slots.default" class="mt-5 flex flex-wrap items-center justify-center gap-2">
      <slot />
    </div>
  </div>
</template>
