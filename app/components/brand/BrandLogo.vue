<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' | 'lg'; to?: string | null; markOnly?: boolean }>(), {
  size: 'md',
  to: '/'
})

const marks = { sm: 'h-7 w-7', md: 'h-8 w-8', lg: 'h-10 w-10' }
const wordmarks = { sm: 'text-[13px]', md: 'text-sm', lg: 'text-base' }
</script>

<template>
  <component :is="to ? 'NuxtLink' : 'div'" :to="to || undefined" class="group flex items-center gap-2.5" aria-label="Rally Coach home">
    <span
      class="relative grid shrink-0 place-items-center rounded-xl border border-lime/30 bg-lime-soft text-lime-text transition duration-300 group-hover:border-lime/60"
      :class="marks[size]"
    >
      <svg viewBox="0 0 32 32" fill="none" class="h-[68%] w-[68%]" aria-hidden="true">
        <circle cx="16" cy="16" r="11.5" stroke="currentColor" stroke-width="2" />
        <path d="M8.4 8.6c4.6 1.9 7.4 5.6 7.6 10.2.2 3.6-1.1 6.6-3.6 9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
        <path d="M23.8 8.4c-4.6 2-7.2 5.7-7.3 10.3-.1 3.5 1.3 6.4 3.8 8.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" opacity="0.55" />
        <circle cx="16" cy="16" r="2.1" fill="currentColor" opacity="0.85" />
      </svg>
    </span>
    <span v-if="!markOnly" class="flex flex-col leading-none">
      <span class="font-display font-bold tracking-[0.14em] text-ink" :class="wordmarks[size]">RALLY</span>
      <span class="mt-1 text-[9px] font-medium tracking-[0.34em] text-subtle">COACH</span>
    </span>
  </component>
</template>
