<script setup lang="ts">
defineProps<{
  title: string
  description?: string
  eyebrow?: string
  backTo?: string
  backLabel?: string
}>()
</script>

<template>
  <header class="mb-5 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
    <div class="min-w-0">
      <NuxtLink
        v-if="backTo"
        :to="backTo"
        class="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink"
      >
        <AppIcon name="arrow-left" :size="14" />
        {{ backLabel || 'Back' }}
      </NuxtLink>
      <p v-if="eyebrow" class="rc-label mb-1.5">{{ eyebrow }}</p>
      <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{{ title }}</h1>
      <p v-if="description" class="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
