<script setup lang="ts">
defineProps<{ error?: string | null; id?: string }>()
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <div>
    <label class="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
      <button
        type="button"
        role="checkbox"
        :aria-checked="model"
        class="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border transition"
        :class="model ? 'border-lime bg-lime text-[#0A0D0F]' : 'border-line-strong bg-surface-2'"
        @click="model = !model"
      >
        <AppIcon v-if="model" name="check" :size="11" :stroke-width="3" />
      </button>
      <span @click.prevent="model = !model"><slot /></span>
    </label>
    <p v-if="error" class="mt-1.5 text-xs text-negative" role="alert">{{ error }}</p>
  </div>
</template>
