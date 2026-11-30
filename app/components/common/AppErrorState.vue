<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    message?: string
    retryLabel?: string
  }>(),
  {
    title: 'Something went wrong',
    message: 'We could not load this content. Check your connection and try again.',
    retryLabel: 'Try again'
  }
)

defineEmits<{ (event: 'retry'): void }>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 text-center">
    <div class="mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-negative/25 bg-negative/10 text-negative">
      <AppIcon name="alert-triangle" :size="24" />
    </div>
    <h3 class="text-base font-semibold text-ink">{{ title }}</h3>
    <p class="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{{ message }}</p>
    <div class="mt-5 flex gap-2">
      <AppButton variant="secondary" size="sm" icon="refresh" @click="$emit('retry')">{{ retryLabel }}</AppButton>
      <slot />
    </div>
  </div>
</template>
