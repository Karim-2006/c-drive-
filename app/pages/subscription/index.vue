<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatDate, relativeTime } from '~/utils/format'
import { formatMoney, plans } from '~/config/plans'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Subscription' })

const subscription = useSubscriptionStore()
const user = useUserStore()
const toast = useToast()
const cancelOpen = ref(false)

const plan = computed(() => subscription.plan)
const intervalLabel = computed(() => (subscription.subscription.interval === 'monthly' ? 'Monthly' : 'Annual'))
const renewLabel = computed(() =>
  subscription.subscription.renewsAt ? formatDate(subscription.subscription.renewsAt) : '—'
)
const statusMeta = computed(() => {
  const status = subscription.subscription.status
  return status === 'active'
    ? { label: 'Active', variant: 'positive' as const }
    : status === 'cancelled'
      ? { label: 'Cancelled', variant: 'warning' as const }
      : status === 'past_due'
        ? { label: 'Past due', variant: 'negative' as const }
        : { label: 'Inactive', variant: 'neutral' as const }
})

function confirmCancel() {
  subscription.cancelSubscription()
  cancelOpen.value = false
  toast.success('Cancellation scheduled', 'Access continues until the end of the current period.')
}

function resume() {
  subscription.resumeSubscription()
  toast.success('Subscription resumed', 'Your plan will renew as normal.')
}

function downloadInvoice(id: string) {
  const invoice = subscription.invoices.find((item) => item.id === id)
  if (!invoice || !import.meta.client) return
  const content = [
    'RALLY COACH — DEMONSTRATION INVOICE',
    'No payment has been taken. This document is generated locally for interface review.',
    '',
    `Invoice: ${invoice.number}`,
    `Date: ${formatDate(invoice.date)}`,
    `Plan: ${invoice.planName}`,
    `Amount: ${formatMoney(invoice.amount, invoice.currency)}`,
    `Status: ${invoice.status}`,
    '',
    `Billed to: ${user.profile.fullName} <${user.profile.email}>`
  ].join('\n')
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${invoice.number}.txt`
  link.click()
  URL.revokeObjectURL(url)
  toast.info('Invoice downloaded', 'Demonstration invoice — not a receipt of payment.')
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Billing"
      title="Subscription"
      description="Your plan, analysis credits and billing history. No payment provider is connected in this preview."
    >
      <template #actions>
        <DemoBadge label="Demo billing" />
        <AppButton to="/subscription/plans" icon="zap">Manage plan</AppButton>
      </template>
    </PageHeader>

    <div class="mb-4 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[11px] leading-relaxed text-warning">
      <AppIcon name="alert-triangle" :size="14" class="mt-0.5 shrink-0" />
      <p>
        <span class="font-semibold">Payments are not connected.</span>
        Plan changes, credits and invoices below are local demonstration state. Upgrading never charges a card.
      </p>
    </div>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div class="min-w-0 space-y-4">
        <AppCard>
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <AppBadge variant="lime" uppercase>{{ plan.name }}</AppBadge>
                <AppBadge :variant="statusMeta.variant" dot>{{ statusMeta.label }}</AppBadge>
              </div>
              <h2 class="mt-2 text-lg font-semibold text-ink">{{ plan.tagline }}</h2>
              <p class="mt-1 text-[12px] text-muted">
                {{ subscription.subscription.interval === 'monthly' ? 'Monthly' : 'Annual' }} billing ·
                {{ plan.analysesPerMonth === null ? 'Unlimited analyses' : `${plan.analysesPerMonth} analyses per month` }}
              </p>
            </div>
            <div class="text-right">
              <p class="font-display text-2xl font-semibold text-ink">
                {{ formatMoney(plan.price[subscription.subscription.interval], plan.currency) }}
              </p>
              <p class="text-[10px] text-subtle">{{ intervalLabel }} · renews {{ renewLabel }}</p>
            </div>
          </div>

          <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div v-for="item in [
              { label: 'Plan', value: plan.name },
              { label: 'Interval', value: intervalLabel },
              { label: 'Started', value: subscription.subscription.startedAt ? formatDate(subscription.subscription.startedAt) : '—' },
              { label: 'Renews', value: renewLabel }
            ]" :key="item.label" class="rounded-lg border border-line bg-surface-2 px-2.5 py-2">
              <p class="text-[9px] uppercase tracking-[0.1em] text-subtle">{{ item.label }}</p>
              <p class="mt-0.5 truncate text-[12px] font-medium text-ink">{{ item.value }}</p>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap gap-2">
            <AppButton size="sm" to="/subscription/plans" icon="zap">Change plan</AppButton>
            <AppButton v-if="!subscription.subscription.cancelAtPeriodEnd" size="sm" variant="ghost" icon="ban" @click="cancelOpen = true">
              Cancel subscription
            </AppButton>
            <AppButton v-else size="sm" variant="secondary" icon="refresh" @click="resume">Resume subscription</AppButton>
            <AppButton size="sm" variant="ghost" to="/help#contact" icon="life-buoy">Billing support</AppButton>
          </div>

          <p v-if="subscription.subscription.cancelAtPeriodEnd" class="mt-3 rounded-lg border border-warning/25 bg-warning/10 px-2.5 py-2 text-[10px] text-warning">
            Cancellation is scheduled. You keep access until {{ renewLabel }}.
          </p>
        </AppCard>

        <!-- Usage -->
        <AppCard>
          <SectionHeader title="Usage history" subtitle="Credits and renewals">
            <template #actions>
              <NuxtLink to="/subscription/billing" class="text-[11px] font-medium text-lime-text hover:underline">All billing</NuxtLink>
            </template>
          </SectionHeader>
          <ul class="divide-y divide-line">
            <li v-for="entry in subscription.usage.slice(0, 6)" :key="entry.id" class="flex items-center gap-3 py-2.5">
              <span
                class="grid h-8 w-8 shrink-0 place-items-center rounded-lg border"
                :class="entry.type === 'renewal' ? 'border-positive/25 bg-positive/10 text-positive' : entry.type === 'topup' ? 'border-info/25 bg-info/10 text-info' : 'border-line bg-surface-2 text-muted'"
              >
                <AppIcon :name="entry.type === 'renewal' ? 'refresh' : entry.type === 'topup' ? 'plus' : 'scan'" :size="14" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-[12px] font-medium text-ink">{{ entry.description }}</p>
                <p class="text-[10px] text-subtle">{{ relativeTime(entry.date) }} · demo</p>
              </div>
              <span class="shrink-0 text-[12px] font-medium" :class="entry.credits > 0 ? 'text-positive' : 'text-muted'">
                {{ entry.credits > 0 ? '+' : '' }}{{ entry.credits }}
              </span>
            </li>
          </ul>
        </AppCard>

        <!-- Invoices -->
        <AppCard>
          <SectionHeader title="Recent invoices" subtitle="Demonstration documents" action-to="/subscription/billing" action-label="Billing history" />
          <ul class="divide-y divide-line">
            <li v-for="invoice in subscription.invoices.slice(0, 3)" :key="invoice.id" class="flex items-center gap-3 py-2.5">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
                <AppIcon name="receipt" :size="14" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-[12px] font-medium text-ink">{{ invoice.number }}</p>
                <p class="text-[10px] text-subtle">{{ formatDate(invoice.date) }} · {{ invoice.planName }}</p>
              </div>
              <div class="flex shrink-0 items-center gap-2">
                <span class="text-[12px] font-medium text-ink">{{ formatMoney(invoice.amount, invoice.currency) }}</span>
                <AppButton size="icon-sm" variant="ghost" icon="download" :aria-label="`Download ${invoice.number}`" @click="downloadInvoice(invoice.id)" />
              </div>
            </li>
          </ul>
        </AppCard>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Credit balance" subtitle="Resets each cycle" />
          <div class="flex items-center gap-4">
            <ProgressRing :value="subscription.creditPercent" :size="92" :stroke="7" label="Left" tone="lime" />
            <div class="min-w-0">
              <p class="font-display text-xl font-semibold text-ink">
                {{ subscription.credits.remaining }}<span class="text-sm text-subtle">/{{ subscription.credits.total || '∞' }}</span>
              </p>
              <p class="mt-0.5 text-[11px] text-subtle">{{ subscription.credits.usedThisCycle }} used</p>
              <p class="mt-1 text-[10px] text-subtle">Resets {{ formatDate(subscription.credits.resetsAt) }}</p>
            </div>
          </div>
          <AppButton class="mt-3" block size="sm" variant="secondary" to="/subscription/plans" icon="plus">Get more credits</AppButton>
        </AppCard>

        <AppCard>
          <SectionHeader title="Payment method" subtitle="Provider status" />
          <div class="flex items-center gap-2.5 rounded-xl border border-warning/25 bg-warning/10 p-2.5">
            <AppIcon name="credit-card" :size="16" class="text-warning" />
            <div class="min-w-0">
              <p class="text-[11px] font-medium text-warning">Not connected</p>
              <p class="text-[10px] leading-relaxed text-warning/90">No provider or card is attached to this account.</p>
            </div>
          </div>
          <p class="mt-2 text-[10px] leading-relaxed text-subtle">
            When Stripe or another provider is connected, this panel will host card management, receipts and tax details.
          </p>
        </AppCard>

        <AppCard>
          <SectionHeader title="Plan options" subtitle="Available tiers" />
          <ul class="space-y-1.5">
            <li v-for="option in plans" :key="option.id" class="flex items-center justify-between rounded-lg border border-line bg-surface-2 px-2.5 py-2">
              <span class="text-[11px]" :class="option.id === plan.id ? 'font-semibold text-lime-text' : 'text-muted'">{{ option.name }}</span>
              <span class="text-[10px] text-subtle">{{ option.analysesPerMonth === null ? 'Unlimited' : `${option.analysesPerMonth}/mo` }}</span>
            </li>
          </ul>
        </AppCard>
      </aside>
    </div>

    <AppModal v-model:open="cancelOpen" title="Cancel subscription?" description="You keep access until the end of the current period." size="sm">
      <div class="space-y-2 text-[12px] leading-relaxed text-muted">
        <p>Your {{ plan.name }} plan stays active until {{ renewLabel }}. After that, the account drops to Free with 3 analyses per month.</p>
        <p class="rounded-lg border border-warning/25 bg-warning/10 px-2.5 py-2 text-[10px] text-warning">
          No payment provider is connected, so no billing changes occur. This only updates local demonstration state.
        </p>
      </div>
      <template #footer>
        <AppButton variant="secondary" @click="cancelOpen = false">Keep plan</AppButton>
        <AppButton variant="danger" @click="confirmCancel">Cancel subscription</AppButton>
      </template>
    </AppModal>
  </div>
</template>
