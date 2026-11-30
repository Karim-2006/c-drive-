<script setup lang="ts">
import { computed, ref } from 'vue'
import { demoTrainingPlan, demoTargets } from '~/data/demo/training'
import { coachSuggestions } from '~/data/demo/coach'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Training' })

const toast = useToast()
const drills = ref(demoTrainingPlan.drills.map((drill) => ({ ...drill })))
const completedCount = computed(() => drills.value.filter((drill) => drill.completed).length)
const progress = computed(() => Math.round((completedCount.value / drills.value.length) * 100))

const intensityTone: Record<string, string> = {
  low: 'border-info/25 bg-info/10 text-info',
  medium: 'border-warning/25 bg-warning/10 text-warning',
  high: 'border-negative/25 bg-negative/10 text-negative'
}

function toggleDrill(id: string) {
  drills.value = drills.value.map((drill) => (drill.id === id ? { ...drill, completed: !drill.completed } : drill))
  const drill = drills.value.find((item) => item.id === id)
  if (drill?.completed) toast.success('Drill completed', drill.title)
}

const totalMinutes = computed(() => drills.value.filter((drill) => drill.completed).reduce((sum, drill) => sum + drill.durationMinutes, 0))
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Training"
      title="Weekly training plan"
      description="Drills generated from report findings. Completing them is local in this preview — no training API is connected."
    >
      <template #actions>
        <DemoBadge />
        <AppButton size="sm" variant="secondary" to="/coach" icon="sparkles">Ask the coach</AppButton>
      </template>
    </PageHeader>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div class="min-w-0 space-y-4">
        <AppCard>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="rc-label">Focus this week</p>
              <h2 class="mt-1 text-lg font-semibold text-ink">{{ demoTrainingPlan.goal }}</h2>
              <p class="mt-1 text-[11px] text-subtle">{{ demoTrainingPlan.weekLabel }} · {{ drills.length }} drills · {{ totalMinutes }} min completed</p>
            </div>
            <ProgressRing :value="progress" :size="84" :stroke="7" label="Done" />
          </div>

          <div class="mt-4 space-y-2">
            <div
              v-for="drill in drills"
              :key="drill.id"
              class="rounded-xl border transition"
              :class="drill.completed ? 'border-lime/30 bg-lime-soft/20' : 'border-line bg-surface-2/60'"
            >
              <div class="flex items-start gap-3 p-3">
                <button
                  type="button"
                  role="checkbox"
                  :aria-checked="drill.completed"
                  :aria-label="`Mark ${drill.title} as ${drill.completed ? 'incomplete' : 'complete'}`"
                  class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition"
                  :class="drill.completed ? 'border-lime bg-lime text-[#0A0D0F]' : 'border-line-strong bg-surface'"
                  @click="toggleDrill(drill.id)"
                >
                  <AppIcon v-if="drill.completed" name="check" :size="11" :stroke-width="3.4" />
                </button>
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-[13px] font-medium" :class="drill.completed ? 'text-muted line-through decoration-subtle/40' : 'text-ink'">
                      {{ drill.title }}
                    </p>
                    <span class="rounded-full border px-1.5 py-0.5 text-[9px] font-medium capitalize" :class="intensityTone[drill.intensity]">
                      {{ drill.intensity }}
                    </span>
                  </div>
                  <p class="mt-1 text-[11px] leading-relaxed text-subtle">{{ drill.description }}</p>
                  <div class="mt-1.5 flex items-center gap-3 text-[10px] text-subtle">
                    <span class="inline-flex items-center gap-1"><AppIcon name="clock" :size="10" /> {{ drill.durationMinutes }} min</span>
                    <span class="inline-flex items-center gap-1"><AppIcon name="target" :size="10" /> {{ drill.focus }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Suggested next questions" subtitle="Once coaching is connected" />
          <div class="flex flex-wrap gap-2">
            <NuxtLink
              v-for="suggestion in coachSuggestions.slice(0, 3)"
              :key="suggestion.id"
              to="/coach"
              class="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[11px] text-muted transition hover:border-line-strong hover:text-ink"
            >
              {{ suggestion.label }}
            </NuxtLink>
          </div>
          <div class="mt-3 rounded-lg border border-warning/25 bg-warning/10 p-2.5 text-[10px] leading-relaxed text-warning">
            Training plans are demonstration content. When the coaching API is live, plans will be generated from your
            latest report findings and adjusted by completion history.
          </div>
        </AppCard>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Weekly targets" subtitle="Demonstration goals" />
          <div class="space-y-3">
            <div v-for="target in demoTargets" :key="target.id">
              <MeterBar
                :label="target.label"
                :value="target.current"
                :max="target.target"
                :suffix="` / ${target.target} ${target.unit}`"
                :tone="target.current >= target.target ? 'lime' : 'info'"
              />
            </div>
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Log a session" subtitle="Add a clip to count this week" />
          <p class="text-[11px] leading-relaxed text-muted">
            Recording a clip is the most reliable way to log training. Each analysis adds a session to your weekly goal.
          </p>
          <AppButton class="mt-3" block size="sm" to="/analyze/camera" icon="camera">Record a session</AppButton>
          <AppButton class="mt-2" block size="sm" variant="secondary" to="/analyze?mode=upload" icon="upload">Upload a clip</AppButton>
        </AppCard>

        <AppCard>
          <SectionHeader title="Load guidance" subtitle="General advice" />
          <p class="text-[11px] leading-relaxed text-muted">
            Keep high-intensity drills to two per week and stop if pain persists. Rally Coach does not provide medical
            advice.
          </p>
        </AppCard>
      </aside>
    </div>
  </div>
</template>
