<script setup lang="ts">
import { computed, resolveComponent } from 'vue'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'subtle'
type Size = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const props = withDefaults(
  defineProps<{
    variant?: Variant
    size?: Size
    type?: 'button' | 'submit' | 'reset'
    to?: string
    block?: boolean
    loading?: boolean
    disabled?: boolean
    icon?: string
    iconRight?: string
    iconSize?: number
    ariaLabel?: string
  }>(),
  { variant: 'primary', size: 'md', type: 'button', block: false, loading: false, disabled: false, iconSize: 18 }
)

const emit = defineEmits<{ (event: 'click', payload: MouseEvent): void }>()

const NuxtLink = resolveComponent('NuxtLink')
const tag = computed(() => (props.to ? NuxtLink : 'button'))

const isDisabled = computed(() => props.disabled || props.loading)

const variants: Record<Variant, string> = {
  primary:
    'bg-lime text-[#0A0D0F] hover:bg-lime-deep active:scale-[0.985] shadow-[0_12px_34px_-16px_rgba(212,255,84,0.65)]',
  secondary: 'bg-surface-2 text-ink border border-line hover:border-line-strong active:scale-[0.985]',
  outline: 'border border-line-strong text-ink hover:bg-surface-2 active:scale-[0.985]',
  ghost: 'text-muted hover:text-ink hover:bg-surface-2',
  danger: 'bg-negative/10 text-negative border border-negative/30 hover:bg-negative/15',
  subtle: 'bg-lime-soft text-lime-text hover:bg-lime/20'
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-[15px] gap-2',
  icon: 'h-11 w-11 p-0',
  'icon-sm': 'h-9 w-9 p-0'
}

const buttonAttrs = computed(() =>
  props.to
    ? { to: props.to, 'aria-disabled': isDisabled ? 'true' : undefined, 'aria-label': props.ariaLabel }
    : {
        type: props.type,
        disabled: isDisabled,
        'aria-busy': props.loading ? 'true' : undefined,
        'aria-label': props.ariaLabel
      }
)

function onClick(event: MouseEvent) {
  if (isDisabled.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <component
    :is="tag"
    v-bind="buttonAttrs"
    class="inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50"
    :class="[variants[variant], sizes[size], block && 'w-full']"
    @click="onClick"
  >
    <AppIcon v-if="loading" name="loader" :size="iconSize" class="animate-spin" />
    <AppIcon v-else-if="icon" :name="icon" :size="iconSize" />
    <slot />
    <AppIcon v-if="iconRight && !loading" :name="iconRight" :size="iconSize" />
  </component>
</template>
