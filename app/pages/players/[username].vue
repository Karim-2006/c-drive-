<script setup lang="ts">
import { computed } from 'vue'
import { getDemoPlayer } from '~/data/demo/leaderboard'
import { countryByCode } from '~/config/app'
import { getSport } from '~/config/sports'
import { formatDate } from '~/utils/format'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const toast = useToast()
const player = computed(() => getDemoPlayer(String(route.params.username)))
const country = computed(() => countryByCode(player.value?.countryCode))
const isSelf = computed(() => player.value?.username === useUserStore().profile.username)

useHead(() => ({ title: player.value ? player.value.displayName : 'Player profile' }))

const badgeIcon: Record<string, string> = { trophy: 'trophy', flame: 'flame', target: 'target', zap: 'zap', medal: 'medal' }

async function share() {
  if (!import.meta.client || !player.value) return
  try {
    await navigator.clipboard.writeText(window.location.href)
    toast.success('Profile link copied')
  } catch {
    toast.info('Copy unavailable', 'Select the address bar to copy this profile link.')
  }
}
</script>

<template>
  <div>
    <AppEmptyState
      v-if="!player"
      icon="user"
      title="Player not found"
      description="This demonstration profile does not exist. Return to the rankings to browse available players."
    >
      <AppButton to="/rankings" icon="trophy">Back to rankings</AppButton>
    </AppEmptyState>

    <div v-else>
      <PageHeader
        back-to="/rankings"
        back-label="Rankings"
        eyebrow="Player profile"
        :title="player.displayName"
        :description="player.bio"
      >
        <template #actions>
          <AppBadge variant="warning" icon="info">Demonstration profile</AppBadge>
          <AppButton size="sm" variant="secondary" icon="share" @click="share">Share</AppButton>
        </template>
      </PageHeader>

      <div class="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div class="space-y-4">
          <AppCard class="text-center">
            <div class="relative mx-auto mb-3 w-fit">
              <AppAvatar :name="player.displayName" size="xl" ring />
              <span v-if="player.rank" class="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border-2 border-surface bg-lime text-[11px] font-bold text-[#0A0D0F]">
                #{{ player.rank }}
              </span>
            </div>
            <h2 class="text-lg font-semibold text-ink">{{ player.displayName }}</h2>
            <p class="text-[12px] text-subtle">@{{ player.username }}</p>
            <p class="mt-1 text-[12px] text-muted">{{ country.flag }} {{ player.countryName }} · {{ player.position }}</p>

            <div class="mt-3 flex flex-wrap justify-center gap-1.5">
              <AppBadge variant="outline">{{ player.skillLevel }}</AppBadge>
              <AppBadge variant="outline" icon="calendar">Joined {{ formatDate(player.joinedAt) }}</AppBadge>
            </div>

            <div class="mt-4 flex items-center justify-between rounded-xl border border-line bg-surface-2 px-3 py-2 text-left">
              <div>
                <p class="text-[9px] uppercase tracking-wider text-subtle">Verification</p>
                <p class="text-[12px] font-medium text-warning">Demonstration</p>
              </div>
              <AppIcon name="alert-triangle" :size="16" class="text-warning" />
            </div>

            <AppButton v-if="isSelf" class="mt-3" block size="sm" variant="secondary" to="/profile" icon-right="arrow-right">
              Edit your profile
            </AppButton>
          </AppCard>

          <AppCard>
            <SectionHeader title="Badges" subtitle="Demonstration achievements" />
            <div v-if="player.badges.length" class="flex flex-wrap gap-2">
              <span v-for="badge in player.badges" :key="badge.id" class="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] text-muted">
                <AppIcon :name="badgeIcon[badge.icon] ?? 'star'" :size="12" class="text-lime-text" />
                {{ badge.label }}
              </span>
            </div>
            <p v-else class="text-[11px] text-subtle">No badges yet.</p>
          </AppCard>

          <div class="rounded-xl border border-line bg-surface-2 p-3 text-[10px] leading-relaxed text-subtle">
            Public profiles only show opt-in statistics. In this preview all values are fixtures and no real athlete is
            represented.
          </div>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Score" :value="player.performanceScore" icon="gauge" hint="Demonstration" />
            <StatCard label="Analyses" :value="player.analysesCount" icon="scan" />
            <StatCard label="Streak" :value="player.streak" suffix="days" icon="flame" />
            <StatCard label="Rank" :value="player.rank ?? '—'" icon="trophy" suffix="demo" />
          </div>

          <AppCard>
            <SectionHeader title="Sports" subtitle="Selected disciplines" />
            <div class="grid gap-2 sm:grid-cols-2">
              <div v-for="sportId in player.sports" :key="sportId" class="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2 p-2.5">
                <span class="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface text-lime-text">
                  <SportGlyph :sport="getSport(sportId)?.icon ?? 'tennis'" :size="16" />
                </span>
                <div class="min-w-0">
                  <p class="truncate text-[12px] font-medium text-ink">{{ getSport(sportId)?.name }}</p>
                  <p class="truncate text-[10px] text-subtle">{{ player.position }} · {{ player.skillLevel }}</p>
                </div>
              </div>
            </div>
          </AppCard>

          <AppCard>
            <SectionHeader title="Recent form" subtitle="Demonstration trend" />
            <LineChart
              :labels="['W1', 'W2', 'W3', 'W4', 'W5']"
              :series="[{ label: 'Score', data: [player.performanceScore - 9, player.performanceScore - 6, player.performanceScore - 4, player.performanceScore - 2, player.performanceScore], color: '#D4FF54' }]"
              :height="180"
              :y-min="50"
              :y-max="100"
            />
          </AppCard>

          <AppCard>
            <SectionHeader title="Compare with your reports" subtitle="Coaching insight" />
            <p class="text-[12px] leading-relaxed text-muted">
              Ranking comparisons will be enabled once verified results and the leaderboard API are connected. Until then
              this profile is a layout reference only.
            </p>
            <div class="mt-3 flex gap-2">
              <AppButton size="sm" variant="secondary" to="/progress" icon="trending">Your progress</AppButton>
              <AppButton size="sm" variant="ghost" to="/rankings" icon="arrow-left">All players</AppButton>
            </div>
          </AppCard>
        </div>
      </div>
    </div>
  </div>
</template>
