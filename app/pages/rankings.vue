<script setup lang="ts">
import { computed, ref } from 'vue'
import { buildLeaderboard, leaderboardSkillLevels, leaderboardPositions } from '~/data/demo/leaderboard'
import { getSport } from '~/config/sports'
import { countryByCode } from '~/config/app'
import { relativeTime } from '~/utils/format'
import type { LeaderboardPeriod, LeaderboardScope, SportId } from '~/types'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Rankings' })

const user = useUserStore()
const sport = ref<SportId>(user.profile.primarySport ?? 'tennis')
const scope = ref<LeaderboardScope>('global')
const period = ref<LeaderboardPeriod>('monthly')
const skill = ref('all')
const position = ref('all')

const sportOptions = computed(() =>
  ['tennis', 'badminton', 'table-tennis', 'pickleball', 'squash'].map((id) => ({ value: id, label: getSport(id)?.name ?? id }))
)
const skillOptions = computed(() => leaderboardSkillLevels.map((level) => ({ value: level, label: level === 'all' ? 'All levels' : level })))
const positionOptions = computed(() => leaderboardPositions.map((item) => ({ value: item, label: item === 'all' ? 'All positions' : item })))

const entries = computed(() =>
  buildLeaderboard({
    scope: scope.value,
    sport: sport.value,
    period: period.value,
    skillLevel: skill.value,
    position: position.value
  })
)

const podium = computed(() => entries.value.slice(0, 3))
const rest = computed(() => entries.value.slice(3))
const sportsCount = computed(() => new Set(entries.value.map((entry) => entry.sport)).size)

const badgeIcon: Record<string, string> = { trophy: 'trophy', flame: 'flame', target: 'target', zap: 'zap', medal: 'medal' }

const trendMeta: Record<string, { icon: string; class: string }> = {
  up: { icon: 'arrow-up', class: 'text-positive' },
  down: { icon: 'arrow-down', class: 'text-negative' },
  flat: { icon: 'minus', class: 'text-subtle' }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Competition"
      title="Player rankings"
      description="Sample standings for interface review. Every entry is a demonstration profile — verified standings will appear only when the ranking API is connected."
    >
      <template #actions>
        <AppBadge variant="warning" icon="info">Demonstration leaderboard</AppBadge>
      </template>
    </PageHeader>

    <div class="mb-4 flex flex-col gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <div class="flex rounded-full border border-line bg-surface-2 p-1">
          <button
            v-for="option in [{ id: 'global', label: 'Global', icon: 'globe' }, { id: 'country', label: user.country.name, icon: 'shield' }] as const"
            :key="option.id"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition"
            :class="scope === option.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
            @click="scope = option.id"
          >
            <AppIcon :name="option.icon" :size="12" />
            {{ option.label }}
          </button>
        </div>

        <div class="flex rounded-full border border-line bg-surface-2 p-1">
          <button
            v-for="option in [{ id: 'weekly', label: 'Weekly' }, { id: 'monthly', label: 'Monthly' }, { id: 'all-time', label: 'All time' }] as const"
            :key="option.id"
            type="button"
            class="rounded-full px-3 py-1.5 text-[11px] font-medium capitalize transition"
            :class="period === option.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
            @click="period = option.id"
          >
            {{ option.label.replace('-', ' ') }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        <AppSelect v-model="sport" :options="sportOptions" size="sm" aria-label="Sport" class="sm:w-40" icon="target" />
        <AppSelect v-model="skill" :options="skillOptions" size="sm" aria-label="Skill level" class="sm:w-40" />
        <AppSelect v-model="position" :options="positionOptions" size="sm" aria-label="Playing position" class="sm:w-44" />
        <span class="hidden text-[11px] text-subtle sm:ml-auto sm:inline">{{ entries.length }} players · {{ sportsCount }} sport(s)</span>
      </div>
    </div>

    <div class="mb-4 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[11px] leading-relaxed text-warning">
      <AppIcon name="alert-triangle" :size="14" class="mt-0.5 shrink-0" />
      <p>
        <span class="font-semibold">No live competition data.</span>
        These entries are fixtures so the leaderboard interface can be reviewed. Nothing here is a real competitive
        ranking, and every profile is marked as a demonstration.
      </p>
    </div>

    <AppEmptyState
      v-if="!entries.length"
      icon="trophy"
      title="No players match these filters"
      description="Try a different sport, skill level or playing position."
    >
      <AppButton variant="secondary" icon="refresh" @click="skill = 'all'; position = 'all'">Reset filters</AppButton>
    </AppEmptyState>

    <div v-else class="space-y-4">
      <!-- Podium -->
      <div class="grid gap-2.5 sm:grid-cols-3">
        <NuxtLink
          v-for="(entry, index) in podium"
          :key="entry.playerId"
          :to="`/players/${entry.username}`"
          class="group relative overflow-hidden rounded-2xl border border-line bg-surface p-3.5 transition hover:border-line-strong"
          :class="index === 0 ? 'sm:order-2 sm:-mt-2 sm:border-lime/40' : index === 1 ? 'sm:order-1' : 'sm:order-3'"
        >
          <div class="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-lime/5 blur-2xl" aria-hidden="true" />
          <div class="relative flex items-center gap-3">
            <div class="relative">
              <AppAvatar :name="entry.displayName" size="md" :ring="index === 0" />
              <span
                class="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-surface text-[9px] font-bold"
                :class="index === 0 ? 'bg-lime text-[#0A0D0F]' : 'bg-surface-3 text-ink'"
              >
                {{ entry.rank }}
              </span>
            </div>
            <div class="min-w-0 flex-1">
              <p class="flex items-center gap-1.5 truncate text-[13px] font-semibold text-ink">
                {{ entry.displayName }}
                <span class="shrink-0 rounded-full border border-warning/30 bg-warning/10 px-1.5 py-0.5 text-[8px] font-medium uppercase tracking-wider text-warning">
                  {{ entry.verification === 'verified' ? 'Verified' : 'Demo' }}
                </span>
              </p>
              <p class="truncate text-[11px] text-subtle">
                {{ countryByCode(entry.countryCode).flag }} {{ entry.countryName }} · {{ entry.skillLevel }}
              </p>
            </div>
            <div class="text-right">
              <p class="font-display text-base font-semibold text-ink">{{ entry.score }}</p>
              <span class="inline-flex items-center gap-1 text-[9px] text-warning">
                <span class="h-1 w-1 rounded-full bg-warning" />
                demo
              </span>
            </div>
          </div>
          <div class="relative mt-2.5 flex flex-wrap gap-1">
            <span v-for="badge in entry.badges" :key="badge.id" class="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-1.5 py-0.5 text-[9px] text-muted">
              <AppIcon :name="badgeIcon[badge.icon] ?? 'star'" :size="9" />
              {{ badge.label }}
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- Table -->
      <AppCard :padded="false" class="overflow-hidden">
        <div class="flex items-center justify-between border-b border-line px-4 py-2.5">
          <p class="text-[12px] font-medium text-ink">Full standings</p>
          <p class="text-[10px] text-subtle">{{ period.replace('-', ' ') }} · {{ scope }}</p>
        </div>
        <div class="hidden grid-cols-[40px_1.6fr_1fr_0.8fr_0.7fr_0.5fr] gap-2 border-b border-line bg-surface-2 px-4 py-2 text-[9px] uppercase tracking-[0.1em] text-subtle sm:grid">
          <span>#</span>
          <span>Player</span>
          <span>Sport / position</span>
          <span>Level</span>
          <span class="text-right">Score</span>
          <span class="text-right">Trend</span>
        </div>
        <ul class="divide-y divide-line">
          <li v-for="entry in rest" :key="entry.playerId">
            <NuxtLink
              :to="`/players/${entry.username}`"
              class="grid grid-cols-[28px_1fr_auto] items-center gap-2 px-4 py-2.5 transition hover:bg-surface-2 sm:grid-cols-[40px_1.6fr_1fr_0.8fr_0.7fr_0.5fr]"
            >
              <span class="font-display text-[12px] font-semibold text-subtle">{{ entry.rank }}</span>
              <span class="flex min-w-0 items-center gap-2.5">
                <AppAvatar :name="entry.displayName" size="xs" />
                <span class="min-w-0">
                  <span class="flex items-center gap-1.5 truncate text-[12px] font-medium text-ink">
                    {{ entry.displayName }}
                    <span
                      class="shrink-0 rounded-full border px-1.5 py-0.5 text-[8px] font-medium uppercase tracking-wider"
                      :class="entry.verification === 'verified' ? 'border-positive/30 bg-positive/10 text-positive' : 'border-warning/30 bg-warning/10 text-warning'"
                    >
                      {{ entry.verification === 'verified' ? 'Verified' : 'Demo' }}
                    </span>
                  </span>
                  <span class="block truncate text-[10px] text-subtle">
                    {{ countryByCode(entry.countryCode).flag }} {{ entry.countryName }} · {{ relativeTime(entry.lastActive) }}
                  </span>
                </span>
              </span>
              <span class="hidden min-w-0 sm:block">
                <span class="block truncate text-[11px] text-muted">{{ getSport(entry.sport)?.name }}</span>
                <span class="block truncate text-[10px] text-subtle">{{ entry.position }}</span>
              </span>
              <span class="hidden text-[11px] text-muted sm:block">{{ entry.skillLevel }}</span>
              <span class="flex items-center justify-end gap-2 font-display text-[13px] font-semibold text-ink sm:block sm:text-right">
                {{ entry.score }}
                <AppIcon :name="trendMeta[entry.trend]?.icon ?? 'minus'" :size="12" class="sm:hidden" :class="trendMeta[entry.trend]?.class" />
              </span>
              <span class="hidden justify-end sm:flex">
                <AppIcon :name="trendMeta[entry.trend]?.icon ?? 'minus'" :size="13" :class="trendMeta[entry.trend]?.class" />
              </span>
            </NuxtLink>
          </li>
        </ul>
      </AppCard>

      <!-- Your standing -->
      <AppCard class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3">
          <AppAvatar :name="user.profile.fullName" size="md" />
          <div>
            <p class="text-[13px] font-medium text-ink">Your standing</p>
            <p class="text-[11px] text-subtle">
              {{ user.preferences.privacy.appearInLeaderboard ? 'Ranked from verified analyses only.' : 'You are not opt-in to leaderboards yet.' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <AppBadge variant="outline">Not ranked</AppBadge>
          <AppButton size="sm" variant="secondary" to="/settings?tab=privacy" icon-right="arrow-right">Privacy settings</AppButton>
        </div>
      </AppCard>
    </div>
  </div>
</template>
