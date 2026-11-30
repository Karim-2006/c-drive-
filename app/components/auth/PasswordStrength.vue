<script setup lang="ts">
import { computed } from 'vue'
import { passwordStrength } from '~/utils/validation'

const props = defineProps<{ password: string }>()
const strength = computed(() => passwordStrength(props.password))
const tones = ['bg-negative', 'bg-negative', 'bg-warning', 'bg-info', 'bg-positive']
</script>

<template>
  <div v-if="password">
    <div class="flex gap-1" aria-hidden="true">
      <span
        v-for="index in 4"
        :key="index"
        class="h-1 flex-1 rounded-full transition-colors duration-300"
        :class="index <= strength.score ? tones[strength.score] : 'bg-surface-3'"
      />
    </div>
    <p class="mt-1.5 text-2xs text-subtle">
      Password strength: <span class="font-medium text-muted">{{ strength.label }}</span>
      <span v-if="strength.hints.length"> · {{ strength.hints[0] }}</span>
    </p>
  </div>
</template>
