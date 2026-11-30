<script setup lang="ts">
import { ref } from 'vue'
import { formatBytes } from '~/utils/format'
import { MAX_UPLOAD_BYTES } from '~/config/pipeline'

const props = withDefaults(defineProps<{ hint?: string; loading?: boolean }>(), {
  hint: 'MP4, MOV or WebM · up to 250 MB · one complete stroke',
  loading: false
})

const emit = defineEmits<{ (event: 'file', file: File): void }>()
const dragging = ref(false)
const input = ref<HTMLInputElement | null>(null)

function handleFiles(files: FileList | null) {
  const file = files?.[0]
  if (file) emit('file', file)
}

function onDrop(event: DragEvent) {
  dragging.value = false
  handleFiles(event.dataTransfer?.files ?? null)
}

function openPicker() {
  if (!props.loading) input.value?.click()
}
</script>

<template>
  <div>
    <div
      class="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition duration-200"
      :class="dragging ? 'border-lime/60 bg-lime-soft/40' : 'border-line-strong bg-surface-2/60 hover:border-lime/40'"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <span class="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-surface text-lime-text">
        <AppIcon :name="loading ? 'loader' : 'upload'" :size="22" :class="loading ? 'animate-spin' : ''" />
      </span>
      <p class="mt-3 text-[14px] font-medium text-ink">{{ loading ? 'Reading clip…' : 'Drop a clip here' }}</p>
      <p class="mt-1 max-w-xs text-[11px] leading-relaxed text-subtle">{{ hint }}</p>
      <AppButton class="mt-4" size="sm" variant="primary" :disabled="loading" icon="film" @click="openPicker">
        Choose video
      </AppButton>
      <p class="mt-2 text-[10px] text-subtle">Files stay in your browser in this preview — nothing is uploaded.</p>
      <input
        ref="input"
        type="file"
        accept="video/*"
        class="sr-only"
        aria-label="Choose a video file"
        @change="handleFiles(($event.target as HTMLInputElement).files)"
      />
    </div>
    <p class="mt-2 text-center text-[10px] text-subtle">Limit {{ formatBytes(MAX_UPLOAD_BYTES) }}</p>
  </div>
</template>
