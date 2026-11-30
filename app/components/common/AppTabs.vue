<script setup lang="ts">
interface TabItem {
  id: string
  label: string
  icon?: string
  count?: number
}

withDefaults(
  defineProps<{
    items: TabItem[]
    variant?: 'pill' | 'underline' | 'scroll'
    ariaLabel?: string
  }>(),
  { variant: 'pill' }
)

const active = defineModel<string>({ default: '' })
</script>

<template>
  <div
    role="tablist"
    :aria-label="ariaLabel"
    class="no-scrollbar flex gap-1.5 overflow-x-auto"
    :class="[
      variant === 'pill' && 'rounded-full border border-line bg-surface-2 p-1',
      variant === 'underline' && 'gap-4 border-b border-line',
      variant === 'scroll' && 'gap-2'
    ]"
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      role="tab"
      :aria-selected="active === item.id"
      class="relative inline-flex shrink-0 items-center gap-1.5 font-medium transition duration-200"
      :class="[
        variant === 'pill' && [
          'h-9 rounded-full px-3.5 text-[13px]',
          active === item.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'
        ],
        variant === 'underline' && [
          '-mb-px h-10 px-0.5 text-[13px]',
          active === item.id ? 'border-b-2 border-lime text-ink' : 'border-b-2 border-transparent text-muted hover:text-ink'
        ],
        variant === 'scroll' && [
          'h-9 rounded-full border px-3.5 text-[13px]',
          active === item.id
            ? 'border-lime/40 bg-lime-soft text-lime-text'
            : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
        ]
      ]"
      @click="active = item.id"
    >
      <AppIcon v-if="item.icon" :name="item.icon" :size="15" />
      {{ item.label }}
      <span
        v-if="item.count !== undefined"
        class="rounded-full px-1.5 py-0.5 text-2xs"
        :class="active === item.id ? 'bg-[#0A0D0F]/10' : 'bg-surface-3 text-subtle'"
      >
        {{ item.count }}
      </span>
    </button>
  </div>
</template>
