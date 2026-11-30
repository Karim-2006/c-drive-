<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { faqs, faqCategories, supportTopics } from '~/data/help'
import { SUPPORT_EMAIL, SUPPORT_HOURS } from '~/config/app'
import { isEmail } from '~/utils/validation'

definePageMeta({ layout: 'default' })
useHead({ title: 'Help & support' })

const query = ref('')
const category = ref<string>('All')
const topic = ref(supportTopics[0]?.id ?? 'bug')
const form = reactive({ name: '', email: '', message: '' })
const errors = reactive<Record<string, string | undefined>>({})
const submitted = ref(false)
const busy = ref(false)
const reference = ref('')

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return faqs
    .filter((faq) => category.value === 'All' || faq.category === category.value)
    .filter((faq) => !term || faq.question.toLowerCase().includes(term) || faq.answer.toLowerCase().includes(term))
})

const selectedTopic = computed(() => supportTopics.find((item) => item.id === topic.value))

function selectTopic(id: string) {
  topic.value = id
  if (import.meta.client) {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

async function submit() {
  errors.name = form.name.trim().length < 2 ? 'Enter your name.' : undefined
  errors.email = !isEmail(form.email) ? 'Enter a valid email address.' : undefined
  errors.message = form.message.trim().length < 12 ? 'Tell us a little more (at least 12 characters).' : undefined
  if (errors.name || errors.email || errors.message) return

  busy.value = true
  await new Promise((resolve) => setTimeout(resolve, 650))
  busy.value = false
  reference.value = `RC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
  submitted.value = true

  // No message is sent: support delivery is not connected in this build.
}

function reset() {
  submitted.value = false
  form.name = ''
  form.email = ''
  form.message = ''
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <div class="max-w-2xl">
      <p class="rc-label">Support</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Help centre</h1>
      <p class="mt-3 text-[15px] leading-relaxed text-muted">
        Capture guidance, analysis questions and billing help. Support delivery is not connected in this preview — the
        form demonstrates the full interaction instead.
      </p>
    </div>

    <div class="relative mt-6 max-w-xl">
      <AppIcon name="search" :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle" />
      <input
        v-model="query"
        type="search"
        placeholder="Search help articles"
        aria-label="Search help articles"
        class="h-12 w-full rounded-full border border-line bg-[var(--rc-input)] pl-10 pr-4 text-[14px] text-ink placeholder:text-subtle/80 focus:border-lime/50 focus:outline-none"
      />
    </div>

    <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <button
        v-for="item in supportTopics"
        :key="item.id"
        type="button"
        class="rc-card p-4 text-left transition hover:border-line-strong"
        @click="selectTopic(item.id)"
      >
        <span class="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface-2 text-lime-text">
          <AppIcon :name="item.icon" :size="17" />
        </span>
        <p class="mt-3 text-[13px] font-medium text-ink">{{ item.label }}</p>
        <p class="mt-0.5 text-[11px] leading-relaxed text-subtle">{{ item.description }}</p>
      </button>
    </div>

    <div class="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div id="faq" class="scroll-mt-24">
          <h2 class="text-xl font-semibold tracking-tight text-ink">Frequently asked questions</h2>
          <div class="mt-3 no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            <button
              v-for="item in ['All', ...faqCategories]"
              :key="item"
              type="button"
              class="shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
              :class="category === item ? 'border-lime/40 bg-lime-soft text-lime-text' : 'border-line bg-surface text-muted hover:text-ink'"
              @click="category = item"
            >
              {{ item }}
            </button>
          </div>

          <div class="mt-3">
            <AppEmptyState
              v-if="!filtered.length"
              compact
              icon="search"
              title="No articles match"
              description="Try a different search term or browse all categories."
            >
              <AppButton size="sm" variant="secondary" @click="query = ''; category = 'All'">Clear filters</AppButton>
            </AppEmptyState>
            <div v-else class="rc-card px-4 py-1">
              <AccordionItem v-for="faq in filtered" :key="faq.id" :question="faq.question" :answer="faq.answer" />
            </div>
          </div>
        </div>

        <div id="contact" class="mt-10 scroll-mt-24">
          <h2 class="text-xl font-semibold tracking-tight text-ink">Contact support</h2>
          <p class="mt-1 text-[13px] text-muted">
            Topic: <span class="text-ink">{{ selectedTopic?.label }}</span>
          </p>

          <div v-if="submitted" class="mt-4 rounded-2xl border border-positive/30 bg-positive/10 p-5">
            <div class="flex items-center gap-2 text-positive">
              <AppIcon name="check-circle" :size="20" />
              <p class="text-[14px] font-semibold">Message prepared</p>
            </div>
            <p class="mt-2 text-[12px] leading-relaxed text-muted">
              Reference <span class="font-mono text-ink">{{ reference }}</span>. Support delivery is not connected in this
              Phase 01 build, so nothing was sent. In production this would create a ticket and email you a copy.
            </p>
            <div class="mt-3 flex gap-2">
              <AppButton size="sm" variant="secondary" icon="refresh" @click="reset">Send another message</AppButton>
              <AppButton size="sm" variant="ghost" to="/dashboard">Back to app</AppButton>
            </div>
          </div>

          <form v-else class="mt-4 space-y-3" novalidate @submit.prevent="submit">
            <div class="grid gap-3 sm:grid-cols-2">
              <AppInput v-model="form.name" label="Your name" icon="user" :error="errors.name" />
              <AppInput v-model="form.email" label="Email" type="email" inputmode="email" icon="mail" :error="errors.email" />
            </div>
            <AppSelect
              v-model="topic"
              label="Topic"
              :options="supportTopics.map((item) => ({ value: item.id, label: item.label }))"
            />
            <AppTextarea
              v-model="form.message"
              label="How can we help?"
              :rows="5"
              :maxlength="800"
              placeholder="Include the sport, stroke and what you expected to happen."
              :error="errors.message"
            />
            <div class="flex items-center justify-between gap-3">
              <p class="text-[10px] text-subtle">We reply within one business day.</p>
              <AppButton type="submit" :loading="busy" icon-right="send">Send message</AppButton>
            </div>
          </form>
        </div>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <h2 class="text-[14px] font-semibold text-ink">Support hours</h2>
          <p class="mt-1 text-[12px] text-muted">{{ SUPPORT_HOURS }}</p>
          <div class="mt-3 flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-2.5 py-2">
            <AppIcon name="mail" :size="14" class="text-lime-text" />
            <span class="truncate text-[11px] text-ink">{{ SUPPORT_EMAIL }}</span>
          </div>
          <p class="mt-2 text-[10px] leading-relaxed text-subtle">Email delivery is not connected in this preview.</p>
        </AppCard>

        <AppCard>
          <h2 class="text-[14px] font-semibold text-ink">Legal</h2>
          <ul class="mt-2 space-y-1.5">
            <li v-for="link in [
              { label: 'Terms of service', to: '/legal/terms' },
              { label: 'Privacy policy', to: '/legal/privacy' },
              { label: 'Pricing and plans', to: '/pricing' }
            ]" :key="link.to">
              <NuxtLink :to="link.to" class="flex items-center justify-between rounded-lg px-2 py-1.5 text-[12px] text-muted transition hover:bg-surface-2 hover:text-ink">
                {{ link.label }}
                <AppIcon name="chevron-right" :size="13" class="text-subtle" />
              </NuxtLink>
            </li>
          </ul>
        </AppCard>

        <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
          <p class="font-medium">Phase 01 preview</p>
          <p class="mt-1 opacity-90">
            Analysis, coaching, payments and support delivery are not connected. Interfaces show their real states where
            possible and clearly label demonstration data.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>
