<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { sportsConfig, getSport } from '~/config/sports'
import { countries, experienceLevels, goalOptions, playingStyles, dominantHandOptions } from '~/config/app'
import { plans } from '~/config/plans'
import type { BillingInterval } from '~/types'
import { isUsername } from '~/utils/validation'
import { onMounted } from 'vue'

definePageMeta({ layout: 'onboarding' })
useHead({ title: 'Set up your profile' })

const store = useOnboardingStore()
const auth = useAuthStore()
const router = useRouter()
const user = useUserStore()
const toast = useToast()
const attempted = ref(false)
const interval = ref<BillingInterval>('monthly')

const sport = computed(() => getSport(store.data.primarySport))
const styles = computed(() => (store.data.primarySport ? playingStyles[store.data.primarySport] : []))
const roleLabel = computed(() => (store.data.primarySport === 'tennis' || store.data.primarySport === 'squash' ? 'Playing style' : 'Playing role'))

const height = computed({
  get: () => (store.data.heightCm ? String(store.data.heightCm) : ''),
  set: (value: string) => (store.data.heightCm = value ? Number(value) : null)
})
const weight = computed({
  get: () => (store.data.weightKg ? String(store.data.weightKg) : ''),
  set: (value: string) => (store.data.weightKg = value ? Number(value) : null)
})

const countryOptions = countries.map((country) => ({ value: country.code, label: `${country.flag}  ${country.name}` }))
const handOptions = dominantHandOptions.map((option) => ({ value: option.value, label: option.label }))

watch(
  () => store.stepIndex,
  () => {
    attempted.value = false
    if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
  }
)

function tryNext() {
  attempted.value = true
  if (!store.canContinue) {
    toast.error('Almost there', store.stepError ?? 'Complete this step to continue.')
    return
  }
  store.next()
}

function finish() {
  attempted.value = true
  if (!store.canContinue) {
    toast.error('Almost there', store.stepError ?? 'Complete this step to continue.')
    return
  }
  if (!store.data.fullName.trim()) {
    store.data.fullName = user.profile.fullName
  }
  if (!store.data.username.trim()) {
    store.data.username = user.profile.username || 'athlete'
  }
  const ok = store.complete()
  if (!ok) {
    toast.error('Could not finish setup', 'Choose a primary sport to continue.')
    return
  }
  toast.success('Workspace ready', 'Your sports and preferences are saved on this device.')
  router.push('/dashboard')
}

onMounted(() => {
  // Prefill from the existing profile so returning users are not asked twice.
  if (!store.data.fullName) store.data.fullName = user.profile.fullName
  if (!store.data.username) store.data.username = user.profile.username
  if (!store.data.countryCode) store.data.countryCode = user.profile.countryCode
})
</script>

<template>
  <div class="flex flex-1 flex-col">
    <div class="mb-6">
      <p class="rc-label mb-2">Step {{ store.stepIndex + 1 }} · {{ store.step.title }}</p>
      <h1 class="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{{ store.step.subtitle }}</h1>
    </div>

    <!-- STEP 1: WELCOME -->
    <section v-if="store.step.id === 'welcome'" class="space-y-4">
      <div class="rc-card relative overflow-hidden p-5 sm:p-6">
        <div class="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-lime/10 blur-3xl" aria-hidden="true" />
        <div class="relative">
          <AppBadge variant="lime" icon="sparkles">Personalised from the first clip</AppBadge>
          <h2 class="mt-4 text-xl font-semibold tracking-tight text-ink sm:text-2xl">Let’s calibrate your coaching.</h2>
          <p class="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            We ask about your sports, style and goals so benchmarks, phase models and drills match the way you actually
            play. Everything can be changed later in Settings.
          </p>
          <ul class="mt-5 grid gap-2 sm:grid-cols-3">
            <li v-for="item in [
              { icon: 'scan', title: 'Sport blueprint', detail: 'Strokes, phases, metrics' },
              { icon: 'target', title: 'Calibrated targets', detail: 'Level-aware benchmarks' },
              { icon: 'sparkles', title: 'Relevant coaching', detail: 'Advice tied to your goals' }
            ]" :key="item.title" class="rounded-xl border border-line bg-surface-2 p-3">
              <AppIcon :name="item.icon" :size="17" class="text-lime-text" />
              <p class="mt-2 text-[12px] font-medium text-ink">{{ item.title }}</p>
              <p class="text-[11px] text-subtle">{{ item.detail }}</p>
            </li>
          </ul>
        </div>
      </div>
      <div class="rounded-xl border border-line bg-surface-2 p-3 text-[11px] leading-relaxed text-muted">
        <span class="font-medium text-ink">Preview note:</span> this build stores your setup locally. Account and profile
        APIs are not connected yet.
      </div>
    </section>

    <!-- STEP 2: SPORTS -->
    <section v-else-if="store.step.id === 'sport'" class="space-y-5">
      <div class="grid gap-2 sm:grid-cols-2">
        <OptionCard
          v-for="item in sportsConfig"
          :key="item.id"
          :label="item.name"
          :description="item.tagline"
          :selected="store.data.sports.includes(item.id)"
          role="checkbox"
          @select="store.toggleSport(item.id)"
        >
          <template #icon>
            <SportGlyph :sport="item.icon" :size="18" />
          </template>
        </OptionCard>
      </div>

      <div v-if="store.data.sports.length > 1" class="rounded-2xl border border-line bg-surface p-4">
        <p class="mb-2 text-[13px] font-medium text-ink">Which is your primary sport?</p>
        <p class="mb-3 text-[11px] text-subtle">Used for dashboard defaults and your main leaderboard.</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="id in store.data.sports"
            :key="id"
            type="button"
            class="rounded-full border px-3 py-1.5 text-xs font-medium transition"
            :class="store.data.primarySport === id ? 'border-lime/50 bg-lime-soft text-lime-text' : 'border-line bg-surface-2 text-muted hover:text-ink'"
            @click="store.setPrimarySport(id)"
          >
            {{ getSport(id)?.name }}
          </button>
        </div>
      </div>

      <div v-if="attempted && store.stepError" class="flex items-center gap-2 text-xs text-negative" role="alert">
        <AppIcon name="alert-circle" :size="14" />
        {{ store.stepError }}
      </div>

      <p class="text-[11px] text-subtle">Selected: {{ store.data.sports.length }} · More sports can be added as the platform grows.</p>
    </section>

    <!-- STEP 3: STYLE -->
    <section v-else-if="store.step.id === 'style'" class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-[13px] font-medium text-ink">{{ roleLabel }} for {{ sport?.name }}</p>
        <SportBadge v-if="sport" :sport-id="sport.id" />
      </div>
      <div class="grid gap-2 sm:grid-cols-2">
        <OptionCard
          v-for="style in styles"
          :key="style.value"
          :label="style.label"
          :description="style.description"
          :selected="store.data.playingStyle === style.value"
          @select="store.data.playingStyle = style.value"
        />
      </div>
      <div v-if="attempted && store.stepError" class="flex items-center gap-2 text-xs text-negative" role="alert">
        <AppIcon name="alert-circle" :size="14" />
        {{ store.stepError }}
      </div>
    </section>

    <!-- STEP 4: EXPERIENCE -->
    <section v-else-if="store.step.id === 'experience'" class="space-y-4">
      <div class="grid gap-2 sm:grid-cols-2">
        <OptionCard
          v-for="level in experienceLevels"
          :key="level.value"
          :label="level.label"
          :description="level.description"
          :icon="level.icon"
          :selected="store.data.experience === level.value"
          @select="store.data.experience = level.value"
        />
      </div>
      <div class="rounded-xl border border-line bg-surface-2 p-3 text-[11px] leading-relaxed text-muted">
        Benchmarks for {{ store.data.experience ?? 'your level' }} level will be used when comparing metrics. This changes
        interpretation targets, not the measurement itself.
      </div>
      <div v-if="attempted && store.stepError" class="flex items-center gap-2 text-xs text-negative" role="alert">
        <AppIcon name="alert-circle" :size="14" />
        {{ store.stepError }}
      </div>
    </section>

    <!-- STEP 5: GOALS -->
    <section v-else-if="store.step.id === 'goals'" class="space-y-4">
      <div class="grid gap-2 sm:grid-cols-2">
        <OptionCard
          v-for="goal in goalOptions"
          :key="goal.value"
          :label="goal.label"
          :description="goal.description"
          :icon="goal.icon"
          role="checkbox"
          :selected="store.data.goals.includes(goal.value)"
          @select="store.toggleGoal(goal.value)"
        />
      </div>
      <div v-if="attempted && store.stepError" class="flex items-center gap-2 text-xs text-negative" role="alert">
        <AppIcon name="alert-circle" :size="14" />
        {{ store.stepError }}
      </div>
    </section>

    <!-- STEP 6: PROFILE -->
    <section v-else-if="store.step.id === 'profile'" class="space-y-4">
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput v-model="store.data.fullName" label="Full name" icon="user" required placeholder="Alex Chen" />
        <AppInput
          v-model="store.data.username"
          label="Username"
          icon="user-plus"
          required
          placeholder="alexchen"
          :error="store.data.username && !isUsername(store.data.username) ? '3–20 characters, letters, numbers, dots or underscores' : undefined"
        />
        <AppSelect v-model="store.data.countryCode" label="Country" :options="countryOptions" icon="globe" />
        <AppSelect v-model="store.data.dominantHand" label="Dominant hand" :options="handOptions" icon="move" />
        <AppInput v-model="height" label="Height (cm) — optional" type="number" inputmode="numeric" placeholder="178" />
        <AppInput v-model="weight" label="Weight (kg) — optional" type="number" inputmode="numeric" placeholder="72" />
      </div>
      <p class="text-[11px] leading-relaxed text-subtle">
        Height and weight are optional and only used for optional load-context notes. They are never shown on public
        profiles.
      </p>
      <div v-if="attempted && store.stepError" class="flex items-center gap-2 text-xs text-negative" role="alert">
        <AppIcon name="alert-circle" :size="14" />
        {{ store.stepError }}
      </div>
    </section>

    <!-- STEP 7: PLAN -->
    <section v-else class="space-y-4">
      <div class="flex items-center justify-between gap-3">
        <p class="text-[13px] text-muted">Prices come from central plan configuration.</p>
        <div class="flex rounded-full border border-line bg-surface-2 p-1">
          <button
            v-for="option in [{ id: 'monthly', label: 'Monthly' }, { id: 'annual', label: 'Annual · save 20%' }] as const"
            :key="option.id"
            type="button"
            class="rounded-full px-3 py-1.5 text-[11px] font-medium transition"
            :class="interval === option.id ? 'bg-lime text-[#0A0D0F]' : 'text-muted hover:text-ink'"
            @click="interval = option.id"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div class="grid gap-2 sm:grid-cols-2">
        <PlanCard
          v-for="plan in plans"
          :key="plan.id"
          :plan="plan"
          :interval="interval"
          :selected="store.data.planId === plan.id"
          selectable
          compact
          :show-features="3"
          @select="store.data.planId = plan.id"
        >
          <template #action>
            <AppButton
              block
              size="sm"
              :variant="store.data.planId === plan.id ? 'primary' : 'outline'"
              @click="store.data.planId = plan.id"
            >
              {{ store.data.planId === plan.id ? 'Selected' : plan.price.monthly === 0 ? 'Start free' : `Choose ${plan.name}` }}
            </AppButton>
          </template>
        </PlanCard>
      </div>

      <div class="rounded-xl border border-warning/25 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
        Payments are not connected in this preview. Choosing a paid plan applies it to local demo state only — no charge
        is made and no card is collected.
      </div>
    </section>

    <!-- Sticky actions -->
    <div class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 backdrop-blur-xl">
      <div class="safe-bottom">
        <div class="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <AppButton variant="ghost" :disabled="store.isFirstStep" icon="chevron-left" @click="store.back()">Back</AppButton>
          <div class="flex items-center gap-2">
            <span class="hidden text-[11px] text-subtle sm:inline">{{ store.step.title }}</span>
            <AppButton v-if="!store.isLastStep" icon-right="arrow-right" @click="tryNext">Continue</AppButton>
            <AppButton v-else icon="check" @click="finish">Start training</AppButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
