<script setup lang="ts">
import { computed } from 'vue'
import { getSport } from '~/config/sports'
import type { SportId } from '~/types'

const props = withDefaults(defineProps<{ sportId: SportId; showLabel?: boolean; size?: 'sm' | 'md' }>(), {
  showLabel: true,
  size: 'sm'
})

const sport = computed(() => getSport(props.sportId))
</script>

<template>
  <span
    v-if="sport"
    class="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 font-medium text-muted"
    :class="size === 'sm' ? 'px-2 py-0.5 text-2xs' : 'px-2.5 py-1 text-xs'"
  >
    <SportGlyph :sport="sport.icon" :size="size === 'sm' ? 13 : 15" />
    <span v-if="showLabel">{{ sport.name }}</span>
  </span>
</template>
