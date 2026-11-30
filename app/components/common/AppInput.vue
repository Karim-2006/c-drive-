<script setup lang="ts">
import { computed, ref, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label?: string
    type?: string
    placeholder?: string
    hint?: string
    error?: string | null
    icon?: string
    autocomplete?: string
    inputmode?: 'text' | 'email' | 'numeric' | 'decimal' | 'tel' | 'search' | 'url'
    required?: boolean
    disabled?: boolean
    maxlength?: number
    suffix?: string
    id?: string
  }>(),
  { type: 'text', required: false, disabled: false }
)

const model = defineModel<string>({ default: '' })
const uid = useId()
const inputId = computed(() => props.id ?? `field-${uid}`)
const describedBy = computed(() =>
  props.error ? `${inputId.value}-error` : props.hint ? `${inputId.value}-hint` : undefined
)
const reveal = ref(false)
const isPassword = computed(() => props.type === 'password')
const resolvedType = computed(() => (isPassword.value ? (reveal.value ? 'text' : 'password') : props.type))
</script>

<template>
  <div class="w-full">
    <label v-if="label" :for="inputId" class="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-muted">
      {{ label }}
      <span v-if="props.required" class="text-lime-text" aria-hidden="true">*</span>
    </label>

    <div
      class="group relative flex items-center rounded-xl border bg-[var(--rc-input)] transition duration-200 focus-within:border-lime/60 focus-within:ring-2 focus-within:ring-lime/20"
      :class="error ? 'border-negative/60' : 'border-line hover:border-line-strong'"
    >
      <AppIcon v-if="icon" :name="icon" :size="17" class="ml-3.5 text-subtle" />
      <input
        :id="inputId"
        v-model="model"
        :type="resolvedType"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :required="required"
        :disabled="disabled"
        :maxlength="maxlength"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="h-12 w-full bg-transparent px-3.5 text-[15px] text-ink placeholder:text-subtle/80 focus:outline-none disabled:opacity-60"
      />
      <button
        v-if="isPassword"
        type="button"
        class="mr-2 grid h-9 w-9 place-items-center rounded-lg text-subtle transition hover:bg-surface-2 hover:text-ink"
        :aria-label="reveal ? 'Hide password' : 'Show password'"
        @click="reveal = !reveal"
      >
        <AppIcon :name="reveal ? 'eye-off' : 'eye'" :size="17" />
      </button>
      <span v-if="suffix && !isPassword" class="mr-3.5 text-xs text-subtle">{{ suffix }}</span>
    </div>

    <p v-if="error" :id="`${inputId}-error`" class="mt-1.5 flex items-start gap-1 text-xs text-negative" role="alert">
      <AppIcon name="alert-circle" :size="13" class="mt-px" />
      {{ error }}
    </p>
    <p v-else-if="hint" :id="`${inputId}-hint`" class="mt-1.5 text-xs text-subtle">{{ hint }}</p>
  </div>
</template>
