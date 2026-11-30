<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'AI Coach' })

const coach = useCoachStore()
const store = useAnalysisStore()
const subscription = useSubscriptionStore()
const user = useUserStore()
const draft = ref('')
const scroller = ref<HTMLElement | null>(null)

const latest = computed(() => store.recent[0] ?? null)
const canUse = computed(() => subscription.hasFeature('coaching'))
const busy = computed(() => coach.status === 'sending')

function send(text?: string) {
  const value = (text ?? draft.value).trim()
  if (!value) return
  coach.send(value)
  draft.value = ''
}

async function scrollToBottom() {
  await nextTick()
  scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' })
}

watch(() => coach.messages.length, scrollToBottom)
onMounted(scrollToBottom)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    send()
  }
}
</script>

<template>
  <div class="mx-auto flex max-w-4xl flex-col">
    <PageHeader
      eyebrow="Coaching"
      title="AI Coach"
      description="Ask about technique, positioning or your latest report. Replies will be grounded in saved analyses once the coaching API is connected."
    >
      <template #actions>
        <AppBadge :variant="coach.availability === 'ready' ? 'positive' : 'warning'" dot>
          {{ coach.availability === 'ready' ? 'Connected' : 'Not connected' }}
        </AppBadge>
        <AppButton size="sm" variant="ghost" icon="refresh" @click="coach.restorePreview">Reset preview</AppButton>
      </template>
    </PageHeader>

    <div v-if="!canUse" class="mb-4 flex flex-col gap-3 rounded-xl border border-warning/25 bg-warning/10 p-3 text-[12px] text-warning sm:flex-row sm:items-center sm:justify-between">
      <p>Your {{ subscription.plan.name }} plan does not include AI coaching. Pro and Elite include it.</p>
      <AppButton size="sm" variant="secondary" to="/subscription/plans">Compare plans</AppButton>
    </div>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div class="rc-card flex min-h-[520px] flex-col overflow-hidden">
        <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div class="flex items-center gap-2.5">
            <span class="relative grid h-9 w-9 place-items-center rounded-full border border-lime/30 bg-lime-soft text-lime-text">
              <AppIcon name="sparkles" :size="16" />
              <span class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-warning" />
            </span>
            <div>
              <p class="text-[13px] font-semibold text-ink">Rally Coach assistant</p>
              <p class="text-[10px] text-subtle">Preview conversation</p>
            </div>
          </div>
          <AppBadge variant="warning">Unavailable</AppBadge>
        </div>

        <div ref="scroller" class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div class="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[11px] leading-relaxed text-warning">
            <AppIcon name="alert-triangle" :size="14" class="mt-0.5 shrink-0" />
            <p>{{ coach.notice }}</p>
          </div>

          <ChatBubble v-for="message in coach.messages" :key="message.id" :message="message" />

          <div v-if="busy" class="flex items-center gap-2 pl-10 text-[11px] text-subtle">
            <AppIcon name="loader" :size="14" class="animate-spin" />
            Preparing a preview response…
          </div>
        </div>

        <div class="border-t border-line px-3 py-3">
          <div class="mb-2 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              v-for="suggestion in coach.suggestions"
              :key="suggestion.id"
              type="button"
              class="shrink-0 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] text-muted transition hover:border-line-strong hover:text-ink"
              @click="send(suggestion.prompt)"
            >
              {{ suggestion.label }}
            </button>
          </div>
          <form class="flex items-end gap-2" @submit.prevent="send()">
            <div class="flex-1">
              <label for="coach-input" class="sr-only">Message the AI coach</label>
              <textarea
                id="coach-input"
                v-model="draft"
                rows="1"
                placeholder="Ask about your technique…"
                class="max-h-32 w-full resize-none rounded-xl border border-line bg-[var(--rc-input)] px-3 py-2.5 text-[13px] text-ink placeholder:text-subtle/80 focus:border-lime/50 focus:outline-none"
                @keydown="onKeydown"
              />
            </div>
            <AppButton type="submit" size="icon" icon="send" aria-label="Send message" :disabled="!draft.trim()" />
          </form>
          <p class="mt-1.5 text-[10px] text-subtle">Enter to send · Shift + Enter for a new line</p>
        </div>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Context" subtitle="What the coach will read" />
          <ul class="space-y-2 text-[11px] leading-relaxed">
            <li class="flex items-start gap-2">
              <AppIcon name="file" :size="12" class="mt-0.5 text-lime-text" />
              <span class="text-muted">
                Latest report:
                <NuxtLink v-if="latest" :to="`/analysis/${latest.id}`" class="font-medium text-lime-text hover:underline">
                  {{ latest.strokeName }} · {{ latest.overallScore ?? '—' }}/100
                </NuxtLink>
                <span v-else>none yet</span>
              </span>
            </li>
            <li class="flex items-start gap-2">
              <AppIcon name="target" :size="12" class="mt-0.5 text-lime-text" />
              <span class="text-muted">Goals: {{ user.profile.goals.join(', ') || 'not set' }}</span>
            </li>
            <li class="flex items-start gap-2">
              <AppIcon name="activity" :size="12" class="mt-0.5 text-lime-text" />
              <span class="text-muted">Sport: {{ user.primarySport?.name ?? 'not set' }}</span>
            </li>
          </ul>
        </AppCard>

        <AppCard>
          <SectionHeader title="Suggestions" subtitle="Tap to send" />
          <div class="flex flex-col gap-1.5">
            <button
              v-for="suggestion in coach.suggestions"
              :key="suggestion.id"
              type="button"
              class="rounded-lg border border-line bg-surface-2 px-2.5 py-2 text-left text-[11px] leading-snug text-muted transition hover:border-line-strong hover:text-ink"
              @click="send(suggestion.prompt)"
            >
              {{ suggestion.prompt }}
            </button>
          </div>
        </AppCard>

        <div class="rounded-xl border border-line bg-surface-2 p-3 text-[10px] leading-relaxed text-subtle">
          Coaching responses are not medical advice. When the model is connected, replies will cite the report and metric
          that triggered them.
        </div>
      </aside>
    </div>
  </div>
</template>
