<script setup lang="ts">
const ui = useUiStore()

const icons = { success: 'check-circle', error: 'alert-circle', info: 'info' }
const tones = {
  success: 'border-positive/30 text-positive',
  error: 'border-negative/30 text-negative',
  info: 'border-info/30 text-info'
}
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] z-[100] flex flex-col items-center gap-2 px-3 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-auto sm:items-end"
    aria-live="polite"
    aria-atomic="false"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in ui.toasts"
        :key="toast.id"
        class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-surface px-4 py-3 shadow-lift"
        :class="tones[toast.variant]"
        role="status"
      >
        <AppIcon :name="icons[toast.variant]" :size="18" class="mt-0.5" />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium text-ink">{{ toast.title }}</p>
          <p v-if="toast.description" class="mt-0.5 text-xs leading-relaxed text-muted">{{ toast.description }}</p>
        </div>
        <button
          type="button"
          class="-mr-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-subtle transition hover:bg-surface-2 hover:text-ink"
          aria-label="Dismiss notification"
          @click="ui.dismissToast(toast.id)"
        >
          <AppIcon name="x" :size="14" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}
</style>
