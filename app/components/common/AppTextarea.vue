<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    hint?: string
    error?: string | null
    rows?: number
    maxlength?: number
  }>(),
  { rows: 3 }
)

const model = defineModel<string>({ default: '' })
const uid = useId()
const id = computed(() => `textarea-${uid}`)
const remaining = computed(() => (props.maxlength ? props.maxlength - model.value.length : null))
</script>

<template>
  <div class="w-full">
    <div v-if="label" class="mb-1.5 flex items-baseline justify-between">
      <label :for="id" class="text-[13px] font-medium text-muted">{{ label }}</label>
      <span v-if="remaining !== null" class="text-2xs text-subtle">{{ remaining }} left</span>
    </div>
    <textarea
      :id="id"
      v-model="model"
      :rows="rows"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :aria-invalid="error ? 'true' : undefined"
      class="w-full resize-none rounded-xl border bg-[var(--rc-input)] px-3.5 py-3 text-[15px] leading-relaxed text-ink placeholder:text-subtle/80 transition focus:border-lime/60 focus:outline-none focus:ring-2 focus:ring-lime/20"
      :class="error ? 'border-negative/60' : 'border-line hover:border-line-strong'"
    />
    <p v-if="error" class="mt-1.5 text-xs text-negative" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-subtle">{{ hint }}</p>
  </div>
</template>
