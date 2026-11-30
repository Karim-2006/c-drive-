<script setup lang="ts">
import { computed, ref } from 'vue'
import { comparisonGroups, comparisonRows, plans, planAmountLabel } from '~/config/plans'
import type { BillingInterval, PlanId } from '~/types'

const props = withDefaults(defineProps<{ interval?: BillingInterval; currentPlanId?: PlanId | null }>(), {
  interval: 'monthly',
  currentPlanId: null
})

const openGroups = ref<string[]>([...comparisonGroups])
const grouped = computed(() =>
  comparisonGroups.map((group) => ({
    group,
    rows: comparisonRows.filter((row) => row.group === group)
  }))
)

function toggle(group: string) {
  openGroups.value = openGroups.value.includes(group)
    ? openGroups.value.filter((item) => item !== group)
    : [...openGroups.value, group]
}

const priceFor = (planId: PlanId) => {
  const plan = plans.find((item) => item.id === planId)
  return plan ? planAmountLabel(plan, props.interval) : '—'
}
</script>

<template>
  <div class="rc-card overflow-hidden">
    <div class="border-b border-line px-4 py-3">
      <h2 class="text-[15px] font-semibold text-ink">Compare plans</h2>
      <p class="text-[11px] text-subtle">Limits come from plan configuration, not individual screens.</p>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr class="border-b border-line bg-surface-2">
            <th class="w-[34%] px-4 py-3 text-[10px] font-medium uppercase tracking-[0.12em] text-subtle">Feature</th>
            <th
              v-for="plan in plans"
              :key="plan.id"
              class="px-3 py-3 text-center"
              :class="currentPlanId === plan.id ? 'bg-lime-soft/30' : ''"
            >
              <p class="text-[12px] font-semibold" :class="plan.recommended ? 'text-lime-text' : 'text-ink'">{{ plan.name }}</p>
              <p class="mt-0.5 text-[10px] text-subtle">{{ priceFor(plan.id) }}</p>
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-for="section in grouped" :key="section.group">
            <tr class="border-b border-line bg-surface-2/50">
              <td :colspan="plans.length + 1" class="px-4 py-2">
                <button type="button" class="flex w-full items-center justify-between text-left" :aria-expanded="openGroups.includes(section.group)" @click="toggle(section.group)">
                  <span class="text-[10px] font-semibold uppercase tracking-[0.14em] text-subtle">{{ section.group }}</span>
                  <AppIcon name="chevron-down" :size="13" class="text-subtle transition" :class="openGroups.includes(section.group) ? 'rotate-180' : ''" />
                </button>
              </td>
            </tr>
            <template v-if="openGroups.includes(section.group)">
              <tr v-for="row in section.rows" :key="row.label" class="border-b border-line/60 last:border-b-0">
                <td class="px-4 py-2.5 text-[12px] text-muted">{{ row.label }}</td>
                <td
                  v-for="plan in plans"
                  :key="plan.id"
                  class="px-3 py-2.5 text-center text-[12px]"
                  :class="currentPlanId === plan.id ? 'bg-lime-soft/20' : ''"
                >
                  <template v-if="typeof row.values[plan.id] === 'boolean'">
                    <AppIcon
                      :name="row.values[plan.id] ? 'check' : 'minus'"
                      :size="14"
                      class="mx-auto"
                      :class="row.values[plan.id] ? 'text-lime-text' : 'text-subtle/60'"
                    />
                  </template>
                  <span v-else class="text-ink">{{ row.values[plan.id] }}</span>
                </td>
              </tr>
            </template>
          </template>
        </tbody>
      </table>
    </div>

    <p class="px-4 py-3 text-[10px] text-subtle">
      Prices exclude applicable taxes. Plans can change while the product is in preview.
    </p>
  </div>
</template>
