<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    description?: string
    icon?: string
    selected?: boolean
    disabled?: boolean
    meta?: string
    compact?: boolean
    role?: 'radio' | 'checkbox'
  }>(),
  { selected: false, disabled: false, compact: false, role: 'radio' }
)

defineEmits<{ (event: 'select'): void }>()
</script>

<template>
  <button
    type="button"
    :role="role"
    :aria-checked="selected"
    :disabled="disabled"
    class="group relative flex w-full items-start gap-3 rounded-2xl border bg-surface p-3.5 text-left transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50"
    :class="[
      selected ? 'border-lime/60 bg-lime-soft/40 shadow-[0_0_0_1px_rgba(212,255,84,0.18)]' : 'border-line hover:border-line-strong hover:bg-surface-2',
      compact ? 'items-center p-3' : ''
    ]"
    @click="$emit('select')"
  >
    <span
      v-if="icon || $slots.icon"
      class="grid shrink-0 place-items-center rounded-xl border transition"
      :class="[
        compact ? 'h-8 w-8' : 'h-10 w-10',
        selected ? 'border-lime/40 bg-lime/15 text-lime-text' : 'border-line bg-surface-2 text-muted group-hover:text-ink'
      ]"
    >
      <slot name="icon">
        <AppIcon v-if="icon" :name="icon" :size="compact ? 15 : 18" />
      </slot>
    </span>
    <span class="min-w-0 flex-1">
      <span class="flex items-center gap-2">
        <span class="truncate text-[13px] font-semibold text-ink" :class="selected ? 'text-lime-text' : ''">{{ label }}</span>
        <span v-if="meta" class="ml-auto shrink-0 text-2xs text-subtle">{{ meta }}</span>
      </span>
      <span v-if="description" class="mt-0.5 block text-xs leading-relaxed text-muted">{{ description }}</span>
    </span>
    <span
      class="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border transition"
      :class="selected ? 'border-lime bg-lime text-[#0A0D0F]' : 'border-line-strong'"
      aria-hidden="true"
    >
      <AppIcon v-if="selected" name="check" :size="10" :stroke-width="3.5" />
    </span>
  </button>
</template>
