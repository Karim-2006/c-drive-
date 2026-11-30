<script setup lang="ts">
import { computed } from 'vue'
import { demoTrainingPlan, demoTargets } from '~/data/demo/training'

const plan = demoTrainingPlan
const completed = computed(() => plan.drills.filter((drill) => drill.completed).length)
</script>

<template>
  <div class="rc-card p-4 sm:p-5">
    <div class="flex items-start justify-between gap-2">
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-[15px] font-semibold text-ink">Training activity</h2>
          <DemoBadge />
        </div>
        <p class="text-[11px] text-subtle">{{ plan.weekLabel }} · {{ plan.goal }}</p>
      </div>
      <span class="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
        <AppIcon name="dumbbell" :size="15" />
      </span>
    </div>

    <div class="mt-3 grid grid-cols-3 gap-2">
      <div v-for="target in demoTargets" :key="target.id" class="rounded-xl border border-line bg-surface-2 p-2.5">
        <p class="text-[10px] leading-tight text-subtle">{{ target.label }}</p>
        <p class="mt-1 text-[13px] font-semibold text-ink">
          {{ target.current }}<span class="text-[10px] font-normal text-subtle">/{{ target.target }}</span>
        </p>
        <div class="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-3">
          <div class="h-full rounded-full bg-lime" :style="{ width: `${Math.min(100, (target.current / target.target) * 100)}%` }" />
        </div>
      </div>
    </div>

    <div class="mt-3 flex items-center justify-between rounded-xl border border-line bg-surface-2 px-3 py-2">
      <span class="text-[11px] text-muted">{{ completed }} of {{ plan.drills.length }} drills completed</span>
      <NuxtLink to="/training" class="inline-flex items-center gap-1 text-[11px] font-medium text-lime-text hover:underline">
        Open
        <AppIcon name="arrow-right" :size="12" />
      </NuxtLink>
    </div>
  </div>
</template>
