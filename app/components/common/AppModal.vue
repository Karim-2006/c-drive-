<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useScrollLock } from '@vueuse/core'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    size?: 'sm' | 'md' | 'lg'
    hideClose?: boolean
    closeOnOverlay?: boolean
  }>(),
  { size: 'md', hideClose: false, closeOnOverlay: true }
)

const open = defineModel<boolean>('open', { default: false })
const panel = ref<HTMLElement | null>(null)
const isLocked = useScrollLock(import.meta.client ? document?.body : null, false)

const sizes = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }

function close() {
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
  if (event.key === 'Tab' && panel.value) {
    const focusable = panel.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }
}

watch(open, async (value) => {
  isLocked.value = value
  if (value) {
    await nextTick()
    panel.value?.querySelector<HTMLElement>('button, [href], input, select, textarea')?.focus()
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="fixed inset-0 z-[80] flex items-end justify-center bg-[var(--rc-overlay)] p-0 backdrop-blur-sm sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        @keydown="onKeydown"
        @click.self="closeOnOverlay && close()"
      >
        <div
          ref="panel"
          class="rc-card max-h-[90dvh] w-full overflow-y-auto rounded-b-none rounded-t-3xl border-line p-5 sm:rounded-3xl sm:p-6"
          :class="sizes[size]"
        >
          <div class="mb-4 flex items-start justify-between gap-4">
            <div class="min-w-0">
              <h2 v-if="title" class="text-lg font-semibold tracking-tight text-ink">{{ title }}</h2>
              <p v-if="description" class="mt-1 text-sm leading-relaxed text-muted">{{ description }}</p>
            </div>
            <button
              v-if="!hideClose"
              type="button"
              class="-mr-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-subtle transition hover:bg-surface-2 hover:text-ink"
              aria-label="Close"
              @click="close"
            >
              <AppIcon name="x" :size="18" />
            </button>
          </div>
          <slot />
          <div v-if="$slots.footer" class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.22s ease;
}
.modal-enter-active > div,
.modal-leave-active > div {
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from > div,
.modal-leave-to > div {
  transform: translateY(24px) scale(0.985);
}
</style>
