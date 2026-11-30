<script setup lang="ts">
import { sportsConfig } from '~/config/sports'
import type { SportId } from '~/types'

defineProps<{ disabled?: boolean }>()
const sport = defineModel<SportId>({ required: true })
</script>

<template>
  <div
    class="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:px-0"
    role="radiogroup"
    aria-label="Choose a sport"
  >
    <button
      v-for="item in sportsConfig"
      :key="item.id"
      type="button"
      role="radio"
      :aria-checked="sport === item.id"
      :disabled="disabled"
      class="group flex min-w-[72px] flex-1 flex-col items-center gap-1.5 rounded-xl border p-2.5 transition duration-200 disabled:opacity-50"
      :class="
        sport === item.id
          ? 'border-lime/55 bg-lime-soft text-lime-text'
          : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
      "
      @click="sport = item.id"
    >
      <SportGlyph :sport="item.icon" :size="22" />
      <span class="text-center text-[10px] font-medium leading-tight">{{ item.shortName }}</span>
    </button>
  </div>
</template>
