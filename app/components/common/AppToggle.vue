<script setup lang="ts">
defineProps<{
  label?: string
  description?: string
  disabled?: boolean
  id?: string
}>()

const model = defineModel<boolean>({ default: false })
</script>

<template>
  <div class="flex items-start justify-between gap-4">
    <div v-if="label || description" class="min-w-0">
      <p class="text-sm font-medium text-ink">{{ label }}</p>
      <p v-if="description" class="mt-0.5 text-xs leading-relaxed text-subtle">{{ description }}</p>
    </div>
    <button
      type="button"
      role="switch"
      :aria-checked="model"
      :aria-label="label"
      :disabled="disabled"
      class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition duration-200 disabled:opacity-50"
      :class="model ? 'border-lime/60 bg-lime' : 'border-line-strong bg-surface-3'"
      @click="model = !model"
    >
      <span
        class="inline-block h-4 w-4 rounded-full bg-[#0A0D0F] shadow transition duration-200 ease-smooth"
        :class="model ? 'translate-x-[22px]' : 'translate-x-1'"
      />
    </button>
  </div>
</template>
