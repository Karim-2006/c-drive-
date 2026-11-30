<script setup lang="ts">
import { watch } from 'vue'
import { useScrollLock } from '@vueuse/core'

withDefaults(defineProps<{ title?: string; description?: string; maxHeight?: string }>(), {
  maxHeight: '85dvh'
})

const open = defineModel<boolean>('open', { default: false })
const isLocked = useScrollLock(import.meta.client ? document?.body : null, false)

watch(open, (value) => {
  isLocked.value = value
})
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="fixed inset-0 z-[75] flex flex-col justify-end" role="dialog" aria-modal="true">
        <div class="absolute inset-0 bg-[var(--rc-overlay)] backdrop-blur-sm" @click="open = false" />
        <div
          class="rc-card relative w-full rounded-b-none rounded-t-3xl border-line px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2.5 shadow-sheet"
          :style="{ maxHeight }"
        >
          <div class="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />
          <div class="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 v-if="title" class="text-base font-semibold text-ink">{{ title }}</h2>
              <p v-if="description" class="mt-0.5 text-xs text-muted">{{ description }}</p>
            </div>
            <button
              type="button"
              class="grid h-8 w-8 place-items-center rounded-full text-subtle hover:bg-surface-2 hover:text-ink"
              aria-label="Close"
              @click="open = false"
            >
              <AppIcon name="x" :size="16" />
            </button>
          </div>
          <div class="overflow-y-auto overscroll-contain">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.24s ease;
}
.sheet-enter-active > div:last-child,
.sheet-leave-active > div:last-child {
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}
.sheet-enter-from > div:last-child,
.sheet-leave-to > div:last-child {
  transform: translateY(100%);
}
</style>
