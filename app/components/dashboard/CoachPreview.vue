<script setup lang="ts">
const insights = [
  {
    icon: 'alert-triangle',
    tone: 'warning',
    title: 'Late racket drop',
    detail: 'Backswing timing scored below the target band in your latest demo report.'
  },
  {
    icon: 'check-circle',
    tone: 'positive',
    title: 'Contact point is stable',
    detail: 'Contact in front of the lead hip is holding across sessions.'
  },
  {
    icon: 'target',
    tone: 'info',
    title: 'Recovery gap',
    detail: 'Reset after contact is slower than the 1.2 s target.'
  }
]

const tones: Record<string, string> = {
  warning: 'text-warning',
  positive: 'text-positive',
  info: 'text-info'
}
</script>

<template>
  <div class="rc-card p-4 sm:p-5">
    <div class="flex items-start justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="grid h-8 w-8 place-items-center rounded-lg border border-lime/30 bg-lime-soft text-lime-text">
          <AppIcon name="sparkles" :size="16" />
        </span>
        <div>
          <h2 class="text-[15px] font-semibold text-ink">AI coaching</h2>
          <p class="text-[11px] text-subtle">Grounded in your reports</p>
        </div>
      </div>
      <AppBadge variant="warning">Not connected</AppBadge>
    </div>

    <ul class="mt-3 space-y-2.5">
      <li v-for="insight in insights" :key="insight.title" class="flex items-start gap-2.5">
        <AppIcon :name="insight.icon" :size="14" :class="['mt-0.5', tones[insight.tone]]" />
        <div class="min-w-0">
          <p class="text-[12px] font-medium text-ink">{{ insight.title }}</p>
          <p class="text-[11px] leading-relaxed text-subtle">{{ insight.detail }}</p>
        </div>
      </li>
    </ul>

    <p class="mt-3 rounded-lg border border-line bg-surface-2 px-2.5 py-2 text-[10px] leading-relaxed text-subtle">
      Coaching model is not connected. These points mirror demo report fields so the interface can be reviewed.
    </p>

    <NuxtLink
      to="/coach"
      class="mt-3 flex items-center justify-between rounded-xl border border-lime/25 bg-lime-soft px-3 py-2.5 text-[12px] font-medium text-lime-text transition hover:border-lime/45"
    >
      Open AI Coach
      <AppIcon name="arrow-right" :size="14" />
    </NuxtLink>
  </div>
</template>
