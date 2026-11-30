<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { apiReadiness, countries, experienceLevels, goalOptions, languageOptions, playingStyles, themeOptions } from '~/config/app'
import { sportsConfig, getSport } from '~/config/sports'
import { isUsername, passwordStrength } from '~/utils/validation'
import type { ExperienceLevel, SportId } from '~/types'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Settings' })

const user = useUserStore()
const auth = useAuthStore()
const toast = useToast()
const router = useRouter()
const route = useRoute()
const { mode, setMode } = useTheme()
const ui = useUiStore()

const validTabs = ['profile', 'security', 'notifications', 'privacy', 'appearance', 'integrations'] as const
type TabId = (typeof validTabs)[number]
const tab = ref<TabId>((validTabs as readonly string[]).includes(String(route.query.tab)) ? (route.query.tab as TabId) : 'profile')

watch(tab, (value) => {
  router.replace({ query: { ...route.query, tab: value } })
})
watch(
  () => route.query.tab,
  (value) => {
    if (typeof value === 'string' && validTabs.includes(value as TabId) && value !== tab.value) tab.value = value as TabId
  }
)

const tabs = [
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'security', label: 'Security', icon: 'lock' },
  { id: 'notifications', label: 'Notifications', icon: 'bell' },
  { id: 'privacy', label: 'Privacy', icon: 'shield' },
  { id: 'appearance', label: 'Appearance', icon: 'palette' },
  { id: 'integrations', label: 'Integrations', icon: 'cpu' }
]

/* ---------------- Profile ---------------- */
const profileDraft = reactive({
  fullName: user.profile.fullName,
  username: user.profile.username,
  countryCode: user.profile.countryCode,
  bio: user.profile.bio,
  heightCm: user.profile.heightCm ? String(user.profile.heightCm) : '',
  weightKg: user.profile.weightKg ? String(user.profile.weightKg) : '',
  playingStyle: user.profile.playingStyle ?? '',
  experience: (user.profile.experience ?? 'intermediate') as ExperienceLevel
})
const profileErrors = reactive<Record<string, string | undefined>>({})

const countryOptions = countries.map((country) => ({ value: country.code, label: `${country.flag}  ${country.name}` }))
const experienceOptions = experienceLevels.map((level) => ({ value: level.value, label: level.label }))
const styleOptions = computed(() => {
  const sport = user.profile.primarySport
  return sport ? playingStyles[sport].map((style) => ({ value: style.value, label: style.label })) : []
})

function toggleSport(id: SportId) {
  user.toggleSport(id)
}

function toggleGoal(value: string) {
  const goals = user.profile.goals.includes(value)
    ? user.profile.goals.filter((goal) => goal !== value)
    : [...user.profile.goals, value]
  user.updateProfile({ goals })
}

function saveProfile() {
  profileErrors.fullName = profileDraft.fullName.trim().length < 2 ? 'Enter your full name.' : undefined
  profileErrors.username = !isUsername(profileDraft.username) ? '3–20 characters, letters, numbers, dots or underscores.' : undefined
  if (profileErrors.fullName || profileErrors.username) {
    toast.error('Check the highlighted fields')
    return
  }
  user.updateProfile({
    fullName: profileDraft.fullName.trim(),
    username: profileDraft.username.trim().toLowerCase(),
    countryCode: profileDraft.countryCode,
    bio: profileDraft.bio.trim(),
    heightCm: profileDraft.heightCm ? Number(profileDraft.heightCm) : null,
    weightKg: profileDraft.weightKg ? Number(profileDraft.weightKg) : null,
    playingStyle: profileDraft.playingStyle || null,
    experience: profileDraft.experience
  })
  toast.success('Profile saved', 'Stored locally in this preview.')
}

/* ---------------- Security ---------------- */
const passwordForm = reactive({ current: '', password: '', confirm: '' })
const passwordErrors = reactive<Record<string, string | undefined>>({})
const passwordBusy = ref(false)

async function changePassword() {
  passwordErrors.current = !passwordForm.current ? 'Enter your current password.' : undefined
  passwordErrors.password =
    passwordForm.password.length < 8
      ? 'Use at least 8 characters.'
      : passwordStrength(passwordForm.password).score < 3
        ? 'Add an uppercase letter, a number or a symbol.'
        : undefined
  passwordErrors.confirm = passwordForm.confirm !== passwordForm.password ? 'Passwords do not match.' : undefined
  if (passwordErrors.current || passwordErrors.password || passwordErrors.confirm) return
  passwordBusy.value = true
  await new Promise((resolve) => setTimeout(resolve, 650))
  passwordBusy.value = false
  passwordForm.current = ''
  passwordForm.password = ''
  passwordForm.confirm = ''
  toast.info('Password validated', 'The auth API is not connected, so the change was not sent. Validation and loading states are live.')
}

/* ---------------- Privacy / notifications ---------------- */
const notificationRows = [
  { key: 'analysisComplete' as const, label: 'Analysis complete', description: 'When a report finishes processing.' },
  { key: 'analysisFailed' as const, label: 'Analysis failed', description: 'When a clip could not be processed.' },
  { key: 'trainingReminder' as const, label: 'Training reminders', description: 'Weekly goals and scheduled sessions.' },
  { key: 'subscriptionRenewal' as const, label: 'Subscription renewal', description: 'Before your plan renews.' },
  { key: 'paymentStatus' as const, label: 'Payment status', description: 'Receipts and failed payments.' },
  { key: 'lowCredits' as const, label: 'Low credits', description: 'When you are close to your monthly limit.' },
  { key: 'achievements' as const, label: 'Achievements', description: 'Streaks, personal bests and badges.' },
  { key: 'productUpdates' as const, label: 'Product updates', description: 'New features and release notes.' }
]

const privacyRows = [
  { key: 'publicProfile' as const, label: 'Public profile', description: 'Anyone with the link can view your athlete profile.' },
  { key: 'showStats' as const, label: 'Show statistics', description: 'Display performance score and analysis count publicly.' },
  { key: 'appearInLeaderboard' as const, label: 'Appear in leaderboards', description: 'Include verified analyses in rankings.' },
  { key: 'shareAnalysisWithCoach' as const, label: 'Share with a coach', description: 'Allow an invited coach to view your reports.' }
]

/* ---------------- Danger zone ---------------- */
const deleteOpen = ref(false)
const deleteConfirm = ref('')
const deleting = ref(false)

async function deleteAccount() {
  if (deleteConfirm.value.trim().toUpperCase() !== 'DELETE') return
  deleting.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))
  if (import.meta.client) {
    localStorage.removeItem('rally-profile')
    localStorage.removeItem('rally-preferences')
    localStorage.removeItem('rally-onboarding-data')
    localStorage.removeItem('rally-onboarding-step')
  }
  auth.logout()
  user.reset()
  deleting.value = false
  deleteOpen.value = false
  toast.success('Account cleared', 'Local profile and settings were removed. No server data existed in this preview.')
  router.push('/')
}

/* ---------------- Appearance ---------------- */
const interfaceLanguage = useLocalStorage('rally-language', user.preferences.locale, { initOnMounted: true })

function setLanguage(value: string) {
  interfaceLanguage.value = value
  user.updatePreferences({ locale: value as typeof user.preferences.locale })
  toast.info('Language preference saved', 'Locale files are not wired up yet — the interface stays in English for Phase 01.')
}

function exportLocalData() {
  if (!import.meta.client) return
  const payload = {
    product: 'RALLY COACH — Phase 01 preview',
    exportedAt: new Date().toISOString(),
    note: 'Contains only data stored in this browser. No server records exist in this build.',
    profile: user.profile,
    preferences: user.preferences,
    stats: user.stats,
    onboarding: (() => {
      try {
        return JSON.parse(localStorage.getItem('rally-onboarding-data') || 'null')
      } catch {
        return null
      }
    })()
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `rally-coach-data-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  toast.success('Local data exported', 'A JSON file with your profile and preferences was downloaded.')
}

const statusTone = (status: string) => (status === 'connected' ? 'positive' : status === 'mocked' ? 'warning' : 'neutral')
</script>

<template>
  <div>
    <PageHeader eyebrow="Account" title="Settings" description="Profile, security, notifications, privacy and appearance.">
      <template #actions>
        <ThemeToggle />
      </template>
    </PageHeader>

    <div class="mb-4">
      <AppTabs v-model="tab" :items="tabs" aria-label="Settings sections" variant="scroll" />
    </div>

    <div class="max-w-3xl space-y-4">
      <!-- PROFILE -->
      <template v-if="tab === 'profile'">
        <AppCard>
          <SectionHeader title="Athlete profile" subtitle="Shown on reports and your public profile" />
          <div class="grid gap-3 sm:grid-cols-2">
            <AppInput v-model="profileDraft.fullName" label="Full name" icon="user" :error="profileErrors.fullName" />
            <AppInput v-model="profileDraft.username" label="Username" icon="user-plus" :error="profileErrors.username" />
            <AppSelect v-model="profileDraft.countryCode" label="Country" :options="countryOptions" icon="globe" />
            <AppSelect v-model="profileDraft.experience" label="Experience" :options="experienceOptions" icon="activity" />
            <AppSelect v-if="styleOptions.length" v-model="profileDraft.playingStyle" label="Playing style" :options="styleOptions" icon="target" />
            <div class="grid grid-cols-2 gap-3">
              <AppInput v-model="profileDraft.heightCm" label="Height (cm)" type="number" inputmode="numeric" placeholder="178" />
              <AppInput v-model="profileDraft.weightKg" label="Weight (kg)" type="number" inputmode="numeric" placeholder="72" />
            </div>
          </div>
          <div class="mt-3">
            <AppTextarea v-model="profileDraft.bio" label="Bio" :maxlength="160" placeholder="Short description for your profile" />
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Sports" subtitle="Select all that apply · first is primary" />
          <div class="flex flex-wrap gap-2">
            <button
              v-for="sport in sportsConfig"
              :key="sport.id"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
              :class="user.profile.sports.includes(sport.id) ? 'border-lime/45 bg-lime-soft text-lime-text' : 'border-line bg-surface-2 text-muted hover:text-ink'"
              :aria-pressed="user.profile.sports.includes(sport.id)"
              @click="toggleSport(sport.id)"
            >
              <SportGlyph :sport="sport.icon" :size="13" />
              {{ sport.name }}
            </button>
          </div>
          <div v-if="user.profile.sports.length > 1" class="mt-3">
            <p class="mb-1.5 text-[11px] text-subtle">Primary sport</p>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="id in user.profile.sports"
                :key="id"
                type="button"
                class="rounded-full border px-2.5 py-1 text-[11px] transition"
                :class="user.profile.primarySport === id ? 'border-lime/45 bg-lime-soft text-lime-text' : 'border-line bg-surface-2 text-muted'"
                @click="user.setPrimarySport(id)"
              >
                {{ getSport(id)?.name }}
              </button>
            </div>
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Training goals" subtitle="Used to prioritise coaching" />
          <div class="flex flex-wrap gap-2">
            <button
              v-for="goal in goalOptions"
              :key="goal.value"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
              :class="user.profile.goals.includes(goal.value) ? 'border-lime/45 bg-lime-soft text-lime-text' : 'border-line bg-surface-2 text-muted hover:text-ink'"
              :aria-pressed="user.profile.goals.includes(goal.value)"
              @click="toggleGoal(goal.value)"
            >
              <AppIcon :name="goal.icon ?? 'target'" :size="12" />
              {{ goal.label }}
            </button>
          </div>
        </AppCard>

        <div class="flex justify-end">
          <AppButton icon="check" @click="saveProfile">Save changes</AppButton>
        </div>
      </template>

      <!-- SECURITY -->
      <template v-else-if="tab === 'security'">
        <AppCard>
          <SectionHeader title="Change password" subtitle="Requires the auth API when connected" />
          <div class="space-y-3">
            <AppInput v-model="passwordForm.current" label="Current password" type="password" autocomplete="current-password" :error="passwordErrors.current" />
            <div>
              <AppInput v-model="passwordForm.password" label="New password" type="password" autocomplete="new-password" :error="passwordErrors.password" />
              <div class="mt-2"><PasswordStrength :password="passwordForm.password" /></div>
            </div>
            <AppInput v-model="passwordForm.confirm" label="Confirm new password" type="password" autocomplete="new-password" :error="passwordErrors.confirm" />
          </div>
          <div class="mt-3 rounded-lg border border-warning/25 bg-warning/10 p-2.5 text-[10px] leading-relaxed text-warning">
            Password changes are validated locally but not persisted. The account API will enforce them.
          </div>
          <AppButton class="mt-3" :loading="passwordBusy" icon="lock" @click="changePassword">Update password</AppButton>
        </AppCard>

        <AppCard>
          <SectionHeader title="Session" subtitle="Signed in with email and password" />
          <dl class="space-y-2 text-[12px]">
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Email</dt>
              <dd class="truncate text-ink">{{ user.profile.email }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Auth method</dt>
              <dd class="text-ink">Email &amp; password</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Session storage</dt>
              <dd class="text-ink">Secure cookie (30 days)</dd>
            </div>
          </dl>
          <AppButton class="mt-3" size="sm" variant="secondary" icon="log-out" @click="auth.logout(); router.push('/')">Log out</AppButton>
        </AppCard>
      </template>

      <!-- NOTIFICATIONS -->
      <AppCard v-else-if="tab === 'notifications'">
        <SectionHeader title="Notification preferences" subtitle="What we send and when" />
        <div class="divide-y divide-line">
          <div v-for="row in notificationRows" :key="row.key" class="py-3">
            <AppToggle
              :model-value="user.preferences.notifications[row.key]"
              :label="row.label"
              :description="row.description"
              @update:model-value="user.setNotificationPreference(row.key, $event)"
            />
          </div>
        </div>
        <p class="mt-3 text-[10px] leading-relaxed text-subtle">
          Preferences save immediately to this device. Delivery is handled by the notifications API when connected.
        </p>
      </AppCard>

      <!-- PRIVACY -->
      <template v-else-if="tab === 'privacy'">
        <AppCard>
          <SectionHeader title="Privacy" subtitle="Control what other athletes can see" />
          <div class="divide-y divide-line">
            <div v-for="row in privacyRows" :key="row.key" class="py-3">
              <AppToggle
                :model-value="user.preferences.privacy[row.key]"
                :label="row.label"
                :description="row.description"
                @update:model-value="user.setPrivacyPreference(row.key, $event)"
              />
            </div>
          </div>
          <p class="mt-3 text-[10px] leading-relaxed text-subtle">
            Videos are never public. Only scores, sports and badges can appear on your profile.
          </p>
        </AppCard>

        <AppCard>
          <SectionHeader title="Your data" subtitle="Export or remove" />
          <div class="flex flex-wrap gap-2">
            <AppButton size="sm" variant="secondary" icon="download" @click="exportLocalData">Export my data</AppButton>
            <AppButton size="sm" variant="secondary" icon="shield" to="/legal/privacy">Privacy policy</AppButton>
          </div>
          <p class="mt-2 text-[10px] leading-relaxed text-subtle">
            Exports a JSON copy of the profile, preferences and stats stored in this browser. Server-side export arrives
            with the account API.
          </p>
        </AppCard>

        <div class="rounded-2xl border border-negative/30 bg-negative/5 p-4">
          <h2 class="text-[14px] font-semibold text-negative">Danger zone</h2>
          <p class="mt-1 text-[11px] leading-relaxed text-muted">
            Deleting your account removes your profile, settings and local demonstration reports. This action cannot be
            undone.
          </p>
          <AppButton class="mt-3" size="sm" variant="danger" icon="trash" @click="deleteOpen = true">Delete account</AppButton>
        </div>
      </template>

      <!-- APPEARANCE -->
      <template v-else-if="tab === 'appearance'">
        <AppCard>
          <SectionHeader title="Theme" subtitle="Applies instantly and saves to this device" />
          <div class="grid gap-2 sm:grid-cols-3">
            <button
              v-for="option in themeOptions"
              :key="option.value"
              type="button"
              class="rounded-xl border p-3 text-left transition"
              :class="mode === option.value ? 'border-lime/50 bg-lime-soft/40' : 'border-line bg-surface-2 hover:border-line-strong'"
              :aria-pressed="mode === option.value"
              @click="setMode(option.value as 'dark' | 'light' | 'system')"
            >
              <span class="flex items-center justify-between">
                <AppIcon :name="option.icon ?? 'palette'" :size="17" :class="mode === option.value ? 'text-lime-text' : 'text-muted'" />
                <AppIcon v-if="mode === option.value" name="check" :size="13" class="text-lime-text" />
              </span>
              <p class="mt-2 text-[12px] font-medium text-ink">{{ option.label }}</p>
              <p class="text-[10px] text-subtle">{{ option.description }}</p>
            </button>
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Language & units" subtitle="Interface preferences" />
          <div class="grid gap-3 sm:grid-cols-2">
            <AppSelect
              :model-value="interfaceLanguage"
              label="Language"
              :options="languageOptions"
              icon="languages"
              @update:model-value="setLanguage"
            />
            <div>
              <p class="mb-1.5 text-[13px] font-medium text-muted">Units</p>
              <div class="flex rounded-xl border border-line bg-surface-2 p-1">
                <button
                  v-for="unit in [{ id: 'metric', label: 'Metric' }, { id: 'imperial', label: 'Imperial' }] as const"
                  :key="unit.id"
                  type="button"
                  class="flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition"
                  :class="user.preferences.units === unit.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
                  @click="user.updatePreferences({ units: unit.id })"
                >
                  {{ unit.label }}
                </button>
              </div>
            </div>
          </div>
          <p class="mt-3 text-[10px] leading-relaxed text-subtle">
            Additional locales are configured but not translated in Phase 01 — interfaces stay in English. Unit choice
            is saved for your profile; measurement labels remain metric in this preview.
          </p>
        </AppCard>

        <AppCard>
          <SectionHeader title="Install the app" subtitle="Add Rally Coach to your home screen" />
          <p class="text-[11px] leading-relaxed text-muted">
            Rally Coach is a progressive web app. Install it for full-screen use, offline shell caching and faster loads.
          </p>
          <AppButton class="mt-3" size="sm" variant="secondary" icon="download" @click="ui.promptInstall()">Install Rally Coach</AppButton>
        </AppCard>
      </template>

      <!-- INTEGRATIONS -->
      <template v-else>
        <AppCard>
          <SectionHeader title="API readiness" subtitle="Reserved endpoints for the next phase" />
          <ul class="divide-y divide-line">
            <li v-for="endpoint in apiReadiness" :key="endpoint.endpoint" class="flex flex-wrap items-start gap-2 py-2.5">
              <span class="rounded border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-muted">{{ endpoint.method }}</span>
              <div class="min-w-0 flex-1">
                <p class="text-[12px] font-medium text-ink">{{ endpoint.label }}</p>
                <p class="truncate font-mono text-[10px] text-subtle">{{ endpoint.path }}</p>
                <p class="mt-0.5 text-[10px] leading-relaxed text-subtle">{{ endpoint.description }}</p>
              </div>
              <AppBadge :variant="statusTone(endpoint.status) === 'positive' ? 'positive' : statusTone(endpoint.status) === 'warning' ? 'warning' : 'neutral'" uppercase>
                {{ endpoint.status }}
              </AppBadge>
            </li>
          </ul>
          <div class="mt-3 rounded-lg border border-line bg-surface-2 p-2.5 font-mono text-[10px] leading-relaxed text-subtle">
            NUXT_PUBLIC_API_BASE_URL=<span class="text-lime-text">""</span> → demo fixtures<br />
            NUXT_PUBLIC_API_BASE_URL=https://api.rallycoach.app → live requests
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Build information" subtitle="Phase 01" />
          <dl class="grid gap-2 text-[11px] sm:grid-cols-2">
            <div v-for="item in [
              { label: 'Framework', value: 'Nuxt 3 · Vue 3 · TypeScript' },
              { label: 'State', value: 'Pinia stores' },
              { label: 'Charts', value: 'Chart.js via vue-chartjs' },
              { label: 'Motion', value: 'anime.js + three.js' },
              { label: 'PWA', value: '@vite-pwa/nuxt' },
              { label: 'API mode', value: 'Demo fixtures' }
            ]" :key="item.label" class="rounded-lg border border-line bg-surface-2 px-2.5 py-2">
              <dt class="text-[9px] uppercase tracking-wider text-subtle">{{ item.label }}</dt>
              <dd class="mt-0.5 text-[11px] text-ink">{{ item.value }}</dd>
            </div>
          </dl>
        </AppCard>
      </template>
    </div>

    <AppModal v-model:open="deleteOpen" title="Delete account" description="This clears local profile data and signs you out." size="sm">
      <div class="space-y-3">
        <p class="text-[12px] leading-relaxed text-muted">
          No server data exists in this preview, so deletion clears this browser's stored profile, preferences and
          onboarding progress.
        </p>
        <AppInput v-model="deleteConfirm" label="Type DELETE to confirm" placeholder="DELETE" />
      </div>
      <template #footer>
        <AppButton variant="secondary" @click="deleteOpen = false">Cancel</AppButton>
        <AppButton variant="danger" :disabled="deleteConfirm.trim().toUpperCase() !== 'DELETE'" :loading="deleting" @click="deleteAccount">
          Delete account
        </AppButton>
      </template>
    </AppModal>
  </div>
</template>
