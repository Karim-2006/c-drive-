<script setup lang="ts">
withDefaults(defineProps<{ title: string; subtitle?: string; actionTo?: string; actionLabel?: string }>(), {})
</script>

<template>
  <div class="mb-3 flex items-end justify-between gap-3">
    <div class="min-w-0">
      <h2 class="text-[15px] font-semibold tracking-tight text-ink">{{ title }}</h2>
      <p v-if="subtitle" class="mt-0.5 text-xs leading-relaxed text-subtle">{{ subtitle }}</p>
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <slot name="actions" />
      <NuxtLink
        v-if="actionTo && actionLabel"
        :to="actionTo"
        class="inline-flex items-center gap-1 text-xs font-medium text-lime-text transition hover:opacity-80"
      >
        {{ actionLabel }}
        <AppIcon name="arrow-right" :size="13" />
      </NuxtLink>
    </div>
  </div>
</template>
