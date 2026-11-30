<script setup lang="ts">
const actions = [
  {
    label: 'Analyze a video',
    description: 'Upload a clip and pick a stroke',
    icon: 'scan',
    to: '/analyze',
    accent: true
  },
  {
    label: 'Record a video',
    description: 'Use the camera guide and record',
    icon: 'camera',
    to: '/analyze/camera'
  },
  {
    label: 'View progress',
    description: 'Scores, consistency and trends',
    icon: 'trending',
    to: '/progress'
  }
]
</script>

<template>
  <div class="space-y-2">
    <NuxtLink
      v-for="action in actions"
      :key="action.to"
      :to="action.to"
      class="group flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-3 transition duration-200 hover:border-line-strong hover:bg-surface-3"
    >
      <span
        class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition"
        :class="action.accent ? 'border-lime/40 bg-lime-soft text-lime-text' : 'border-line bg-surface text-muted group-hover:text-ink'"
      >
        <AppIcon :name="action.icon" :size="17" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-[13px] font-medium text-ink">{{ action.label }}</span>
        <span class="block truncate text-[11px] text-subtle">{{ action.description }}</span>
      </span>
      <AppIcon name="chevron-right" :size="15" class="text-subtle transition group-hover:translate-x-0.5 group-hover:text-muted" />
    </NuxtLink>
  </div>
</template>
