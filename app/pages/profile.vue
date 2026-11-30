<script setup lang="ts">
import { computed, ref } from 'vue'
import { getSport } from '~/config/sports'
import { experienceLevels, playingStyles, goalOptions } from '~/config/app'
import { formatDate } from '~/utils/format'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Profile' })

const user = useUserStore()
const subscription = useSubscriptionStore()
const store = useAnalysisStore()
const toast = useToast()
const tab = ref<'personal' | 'sports' | 'stats'>('personal')

const styleLabel = computed(() => {
  if (!user.profile.playingStyle) return 'Not set'
  const options = user.profile.primarySport ? playingStyles[user.profile.primarySport] : []
  return options.find((option) => option.value === user.profile.playingStyle)?.label ?? user.profile.playingStyle
})
const experienceLabel = computed(
  () => experienceLevels.find((level) => level.value === user.profile.experience)?.label ?? 'Not set'
)
const goalLabels = computed(() =>
  user.profile.goals.map((goal) => goalOptions.find((option) => option.value === goal)?.label ?? goal)
)
const recent = computed(() => store.recent.slice(0, 4))

async function shareProfile() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(window.location.href)
    toast.success('Profile link copied', 'Public profile visibility is controlled in Settings → Privacy.')
  } catch {
    toast.info('Copy unavailable', 'Use your browser address bar to copy this page link.')
  }
}

const tabs = [
  { id: 'personal', label: 'Personal info', icon: 'user' },
  { id: 'sports', label: 'Sports & goals', icon: 'target' },
  { id: 'stats', label: 'Statistics', icon: 'chart' }
]
</script>

<template>
  <div>
    <PageHeader eyebrow="Account" title="Profile" description="Your athlete profile, sports and personal statistics.">
      <template #actions>
        <AppButton size="sm" variant="secondary" icon="share" @click="shareProfile">Share</AppButton>
        <AppButton size="sm" to="/settings?tab=profile" icon="pencil">Edit profile</AppButton>
      </template>
    </PageHeader>

    <div class="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
      <aside class="space-y-4">
        <AppCard class="relative overflow-hidden text-center">
          <div class="absolute inset-x-0 top-0 h-20 bg-grid-fade bg-grid opacity-40" aria-hidden="true" />
          <div class="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-lime/10 to-transparent" aria-hidden="true" />
          <div class="relative pt-6">
            <div class="mx-auto w-fit">
              <AppAvatar :name="user.profile.fullName" :src="user.profile.avatarUrl" size="xl" ring />
            </div>
            <h2 class="mt-3 text-lg font-semibold text-ink">{{ user.profile.fullName }}</h2>
            <p class="text-[12px] text-subtle">@{{ user.profile.username }}</p>
            <p class="mt-1 text-[12px] text-muted">{{ user.country.flag }} {{ user.country.name }}</p>

            <div class="mt-3 flex flex-wrap justify-center gap-1.5">
              <AppBadge variant="lime">{{ subscription.plan.name }} plan</AppBadge>
              <AppBadge variant="outline">{{ experienceLabel }}</AppBadge>
              <AppBadge variant="warning">Demo profile</AppBadge>
            </div>

            <p v-if="user.profile.bio" class="mt-3 text-[11px] leading-relaxed text-muted">{{ user.profile.bio }}</p>

            <div class="mt-4 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-surface-2 py-2">
              <div>
                <p class="font-display text-base font-semibold text-ink">{{ user.stats.performanceScore }}</p>
                <p class="text-[9px] uppercase tracking-wider text-subtle">Score</p>
              </div>
              <div>
                <p class="font-display text-base font-semibold text-ink">{{ user.stats.totalAnalyses }}</p>
                <p class="text-[9px] uppercase tracking-wider text-subtle">Analyses</p>
              </div>
              <div>
                <p class="font-display text-base font-semibold text-ink">{{ user.stats.trainingStreak }}</p>
                <p class="text-[9px] uppercase tracking-wider text-subtle">Streak</p>
              </div>
            </div>
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Account" subtitle="Session details" />
          <dl class="space-y-2 text-[12px]">
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Email</dt>
              <dd class="truncate text-ink">{{ user.profile.email }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Member since</dt>
              <dd class="text-ink">{{ formatDate(user.profile.memberSince) }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Public profile</dt>
              <dd :class="user.preferences.privacy.publicProfile ? 'text-positive' : 'text-subtle'">
                {{ user.preferences.privacy.publicProfile ? 'Visible' : 'Private' }}
              </dd>
            </div>
          </dl>
          <AppButton class="mt-3" block size="sm" variant="secondary" to="/settings?tab=privacy" icon="shield">Privacy settings</AppButton>
        </AppCard>

        <div class="rounded-xl border border-line bg-surface-2 p-3 text-[10px] leading-relaxed text-subtle">
          Profile values are stored locally in this preview. Saving will persist to
          <code class="rounded bg-surface-3 px-1 py-0.5">PATCH /api/v1/me</code> once connected.
        </div>
      </aside>

      <div class="min-w-0 space-y-4">
        <AppTabs v-model="tab" :items="tabs" aria-label="Profile sections" variant="scroll" />

        <!-- Personal -->
        <div v-if="tab === 'personal'" class="space-y-4">
          <AppCard>
            <SectionHeader title="Personal information" subtitle="Used in reports and your profile" />
            <dl class="grid gap-3 sm:grid-cols-2">
              <div v-for="field in [
                { label: 'Full name', value: user.profile.fullName },
                { label: 'Username', value: `@${user.profile.username}` },
                { label: 'Country', value: `${user.country.flag} ${user.country.name}` },
                { label: 'Dominant hand', value: user.profile.dominantHand === 'left' ? 'Left-handed' : 'Right-handed' },
                { label: 'Height', value: user.profile.heightCm ? `${user.profile.heightCm} cm` : 'Not set' },
                { label: 'Weight', value: user.profile.weightKg ? `${user.profile.weightKg} kg` : 'Not set' }
              ]" :key="field.label" class="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
                <dt class="text-[9px] uppercase tracking-[0.1em] text-subtle">{{ field.label }}</dt>
                <dd class="mt-0.5 truncate text-[13px] font-medium text-ink">{{ field.value }}</dd>
              </div>
            </dl>
            <AppButton class="mt-4" size="sm" variant="secondary" to="/settings?tab=profile" icon="pencil">Edit information</AppButton>
          </AppCard>

          <AppCard>
            <SectionHeader title="Bio" subtitle="Shown on your public profile" />
            <p class="text-[12px] leading-relaxed text-muted">{{ user.profile.bio || 'No bio added yet.' }}</p>
          </AppCard>
        </div>

        <!-- Sports -->
        <div v-else-if="tab === 'sports'" class="space-y-4">
          <AppCard>
            <SectionHeader title="Sports" subtitle="Primary sport drives dashboard defaults" />
            <div class="grid gap-2 sm:grid-cols-2">
              <div
                v-for="sportId in user.profile.sports"
                :key="sportId"
                class="flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-2.5"
                :class="sportId === user.profile.primarySport ? 'border-lime/40 bg-lime-soft/30' : ''"
              >
                <span class="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-lime-text">
                  <SportGlyph :sport="getSport(sportId)?.icon ?? 'tennis'" :size="17" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-[12px] font-medium text-ink">{{ getSport(sportId)?.name }}</p>
                  <p class="truncate text-[10px] text-subtle">{{ getSport(sportId)?.tagline }}</p>
                </div>
                <AppBadge v-if="sportId === user.profile.primarySport" variant="lime">Primary</AppBadge>
              </div>
            </div>
            <p v-if="!user.profile.sports.length" class="text-[12px] text-subtle">No sports selected.</p>
          </AppCard>

          <AppCard>
            <SectionHeader title="Playing profile" subtitle="Calibrates benchmarks" />
            <dl class="grid gap-3 sm:grid-cols-2">
              <div class="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
                <dt class="text-[9px] uppercase tracking-[0.1em] text-subtle">Playing style</dt>
                <dd class="mt-0.5 text-[13px] font-medium text-ink">{{ styleLabel }}</dd>
              </div>
              <div class="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
                <dt class="text-[9px] uppercase tracking-[0.1em] text-subtle">Experience</dt>
                <dd class="mt-0.5 text-[13px] font-medium text-ink">{{ experienceLabel }}</dd>
              </div>
            </dl>
            <div class="mt-3">
              <p class="text-[9px] uppercase tracking-[0.1em] text-subtle">Training goals</p>
              <div class="mt-1.5 flex flex-wrap gap-1.5">
                <AppBadge v-for="goal in goalLabels" :key="goal" variant="neutral" icon="target">{{ goal }}</AppBadge>
                <span v-if="!goalLabels.length" class="text-[11px] text-subtle">No goals selected</span>
              </div>
            </div>
            <AppButton class="mt-4" size="sm" variant="secondary" to="/settings?tab=profile" icon="sliders">Adjust profile</AppButton>
          </AppCard>
        </div>

        <!-- Stats -->
        <div v-else class="space-y-4">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Performance" :value="user.stats.performanceScore" icon="gauge" :delta="user.stats.performanceDelta" />
            <StatCard label="Analyses" :value="user.stats.totalAnalyses" icon="scan" />
            <StatCard label="Streak" :value="user.stats.trainingStreak" suffix="days" icon="flame" />
            <StatCard label="Hours trained" :value="user.stats.hoursTrained" icon="clock" />
          </div>

          <AppCard>
            <SectionHeader title="Recent analyses" subtitle="From your library" action-to="/video" action-label="View all" />
            <ul class="divide-y divide-line">
              <li v-for="item in recent" :key="item.id" class="flex items-center gap-3 py-2.5">
                <span class="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
                  <SportGlyph :sport="getSport(item.sport)?.icon ?? 'tennis'" :size="15" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-[12px] font-medium text-ink">{{ item.strokeName }}</p>
                  <p class="text-[10px] text-subtle">{{ formatDate(item.createdAt) }}</p>
                </div>
                <span class="font-display text-[13px] font-semibold text-ink">{{ item.overallScore ?? '—' }}</span>
                <NuxtLink :to="`/analysis/${item.id}`" class="text-[11px] font-medium text-lime-text hover:underline">Open</NuxtLink>
              </li>
            </ul>
          </AppCard>

          <AppCard>
            <SectionHeader title="Progress chart" subtitle="Overall score trend" />
            <LineChart
              :labels="['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']"
              :series="[{ label: 'Score', data: [58, 64, 61, 72, 79, user.stats.performanceScore], color: '#D4FF54' }]"
              :height="200"
              :y-min="40"
              :y-max="100"
            />
          </AppCard>
        </div>
      </div>
    </div>
  </div>
</template>
