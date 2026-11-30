<script setup lang="ts">
import { computed, useId } from 'vue'

interface Option {
  value: string
  label: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    label?: string
    options: Option[]
    hint?: string
    error?: string | null
    size?: 'sm' | 'md'
    icon?: string
    ariaLabel?: string
  }>(),
  { size: 'md' }
)

const model = defineModel<string>({ default: '' })
const uid = useId()
const id = computed(() => `select-${uid}`)
</script>

<template>
  <div class="w-full">
    <label v-if="label" :for="id" class="mb-1.5 block text-[13px] font-medium text-muted">{{ label }}</label>
    <div class="relative">
      <AppIcon
        v-if="icon"
        :name="icon"
        :size="16"
        class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
      />
      <select
        :id="id"
        v-model="model"
        :aria-label="ariaLabel || label"
        class="w-full appearance-none rounded-xl border border-line bg-[var(--rc-input)] pr-9 text-ink transition hover:border-line-strong focus:border-lime/60 focus:outline-none focus:ring-2 focus:ring-lime/20"
        :class="[
          size === 'sm' ? 'h-9 text-[13px]' : 'h-11 text-sm',
          icon ? 'pl-9' : 'pl-3.5',
          error ? 'border-negative/60' : ''
        ]"
      >
        <option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">
          {{ option.label }}
        </option>
      </select>
      <AppIcon
        name="chevron-down"
        :size="16"
        class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-subtle"
      />
    </div>
    <p v-if="error" class="mt-1.5 text-xs text-negative" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-subtle">{{ hint }}</p>
  </div>
</template>
