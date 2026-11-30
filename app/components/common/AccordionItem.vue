<script setup lang="ts">
import { ref, useId } from 'vue'

defineProps<{ question: string; answer: string }>()
const open = ref(false)
const uid = useId()
</script>

<template>
  <div class="border-b border-line last:border-b-0">
    <h3>
      <button
        type="button"
        class="flex w-full items-center justify-between gap-4 py-4 text-left"
        :aria-expanded="open"
        :aria-controls="`acc-${uid}`"
        @click="open = !open"
      >
        <span class="text-sm font-medium text-ink">{{ question }}</span>
        <span
          class="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-muted transition"
          :class="open ? 'rotate-180 border-lime/40 text-lime-text' : ''"
        >
          <AppIcon name="chevron-down" :size="14" />
        </span>
      </button>
    </h3>
    <div v-show="open" :id="`acc-${uid}`" class="pb-4 pr-8 text-[13px] leading-relaxed text-muted">
      {{ answer }}
    </div>
  </div>
</template>
