<script setup lang="ts">
import { computed, resolveComponent } from 'vue'

const props = withDefaults(
  defineProps<{
    as?: string
    to?: string
    interactive?: boolean
    tilt?: boolean
    padded?: boolean
    class?: string | string[] | Record<string, boolean | undefined>
  }>(),
  { interactive: false, tilt: false, padded: true }
)

const NuxtLink = resolveComponent('NuxtLink')
const tag = computed(() => props.to ? NuxtLink : (props.as ?? 'div'))
</script>

<template>
  <component
    :is="tag"
    :to="to"
    v-tilt="tilt ? 5 : undefined"
    class="rc-card block"
    :class="[
      padded ? 'p-4 sm:p-5' : '',
      interactive ? 'transition duration-300 ease-smooth hover:border-line-strong hover:shadow-lift' : '',
      props.class
    ]"
  >
    <slot />
  </component>
</template>
