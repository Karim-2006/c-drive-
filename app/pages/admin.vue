<script setup lang="ts">
import { computed } from 'vue'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Admin dashboard' })

const stats = [
  { label: 'Total users', value: '12,480', delta: 8.4, icon: 'users' },
  { label: 'Monthly revenue', value: '$24,780', delta: 5.1, icon: 'wallet' },
  { label: 'Analyses processed', value: '98,420', delta: 12.6, icon: 'scan' },
  { label: 'Active subscriptions', value: '8,230', delta: 3.2, icon: 'credit-card' }
]

const activity = [
  { title: 'New user registered', detail: 'Demo event · region IN', time: '2 min ago', icon: 'user-plus' },
  { title: 'Payment received', detail: 'Demo event · Pro monthly', time: '5 min ago', icon: 'wallet' },
  { title: 'Analysis completed', detail: 'Demo event · tennis forehand', time: '8 min ago', icon: 'scan' },
  { title: 'Plan upgraded', detail: 'Demo event · Starter → Pro', time: '14 min ago', icon: 'zap' },
  { title: 'Analysis failed', detail: 'Demo event · cropped body', time: '22 min ago', icon: 'alert-triangle' }
]

const growth = computed(() => [42, 48, 46, 55, 61, 58, 67, 72, 70, 78, 84, 91])

const chartSeries = computed(() => [{ label: 'Users', data: growth.value, color: '#D4FF54' }])
const labels = computed(() => ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'])
</script>

<template>
  <div>
    <PageHeader eyebrow="Operations" title="Admin dashboard" description="Revenue, usage and platform activity. Demonstration metrics for the internal view.">
      <template #actions>
        <DemoBadge label="Demo analytics" />
        <AppButton size="sm" variant="secondary" to="/dashboard" icon="arrow-left">User dashboard</AppButton>
      </template>
    </PageHeader>

    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard v-for="stat in stats" :key="stat.label" :label="stat.label" :value="stat.value" :icon="stat.icon" :delta="stat.delta" hint="vs last month" />
    </div>

    <div class="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div class="space-y-4">
        <AppCard>
          <SectionHeader title="User growth" subtitle="Cumulative accounts · demo">
            <template #actions><DemoBadge /></template>
          </SectionHeader>
          <LineChart :labels="labels" :series="chartSeries" :height="200" suffix="k" />
        </AppCard>

        <div class="grid gap-4 sm:grid-cols-2">
          <AppCard>
            <SectionHeader title="Analyses per sport" subtitle="Last 30 days · demo" />
            <BarChart
              :labels="['Tennis', 'Badminton', 'Table tennis', 'Pickleball', 'Squash']"
              :data="[42, 26, 15, 9, 8]"
              :height="170"
              horizontal
              suffix="%"
            />
          </AppCard>
          <AppCard>
            <SectionHeader title="Plan distribution" subtitle="Active subscriptions · demo" />
            <div class="space-y-3">
              <MeterBar label="Free" :value="38" suffix="%" tone="info" />
              <MeterBar label="Starter" :value="24" suffix="%" tone="lime" />
              <MeterBar label="Pro" :value="29" suffix="%" tone="lime" />
              <MeterBar label="Elite" :value="9" suffix="%" tone="warning" />
            </div>
          </AppCard>
        </div>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Recent activity" subtitle="Live feed preview" />
          <ul class="space-y-3">
            <li v-for="item in activity" :key="item.title" class="flex items-start gap-2.5">
              <span class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
                <AppIcon :name="item.icon" :size="13" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-[12px] font-medium text-ink">{{ item.title }}</p>
                <p class="text-[10px] text-subtle">{{ item.detail }}</p>
              </div>
              <span class="shrink-0 text-[9px] text-subtle">{{ item.time }}</span>
            </li>
          </ul>
        </AppCard>

        <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[10px] leading-relaxed text-warning">
          Admin analytics are demonstration fixtures. A protected admin API, role-based access and real revenue reporting
          are out of scope for Phase 01.
        </div>
      </aside>
    </div>
  </div>
</template>
