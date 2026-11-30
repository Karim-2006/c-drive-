<script setup lang="ts">
import { computed } from 'vue'
import { formatDate } from '~/utils/format'
import { formatMoney } from '~/config/plans'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Billing history' })

const subscription = useSubscriptionStore()
const user = useUserStore()
const toast = useToast()

const statusTone = (status: string) => (status === 'paid' ? 'positive' : status === 'open' ? 'warning' : 'neutral')

const totals = computed(() => {
  const paid = subscription.invoices.filter((invoice) => invoice.status === 'paid')
  return {
    count: paid.length,
    amount: paid.reduce((sum, invoice) => sum + invoice.amount, 0)
  }
})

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
  toast.info('Invoice downloaded', 'Demonstration invoice — not proof of payment.')
}
</script>

<template>
  <div>
    <PageHeader
      back-to="/subscription"
      back-label="Subscription"
      eyebrow="Billing"
      title="Billing history"
      description="Invoices, usage and payment method status. Invoices are generated demonstration documents."
    >
      <template #actions>
        <DemoBadge label="Demo invoices" />
      </template>
    </PageHeader>

    <div class="mb-4 grid gap-3 sm:grid-cols-3">
      <StatCard label="Paid invoices" :value="totals.count" icon="receipt" hint="Demonstration records" />
      <StatCard label="Total billed" :value="formatMoney(totals.amount)" icon="wallet" hint="Preview only" />
      <StatCard label="Payment status" value="Not connected" icon="credit-card" hint="No provider attached" />
    </div>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div class="min-w-0 space-y-4">
        <AppCard :padded="false" class="overflow-hidden">
          <div class="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 class="text-[15px] font-semibold text-ink">Invoices</h2>
            <span class="text-[10px] text-subtle">{{ subscription.invoices.length }} records</span>
          </div>
          <ul class="divide-y divide-line">
            <li v-for="invoice in subscription.invoices" :key="invoice.id" class="flex flex-wrap items-center gap-3 px-4 py-3">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
                <AppIcon name="receipt" :size="15" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-[12px] font-medium text-ink">{{ invoice.number }}</p>
                <p class="text-[10px] text-subtle">{{ formatDate(invoice.date) }} · {{ invoice.planName }}</p>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-[12px] font-medium text-ink">{{ formatMoney(invoice.amount, invoice.currency) }}</span>
                <AppBadge :variant="statusTone(invoice.status)" uppercase>{{ invoice.status }}</AppBadge>
                <AppButton size="icon-sm" variant="ghost" icon="download" :aria-label="`Download ${invoice.number}`" @click="downloadInvoice(invoice.id)" />
              </div>
            </li>
          </ul>
          <div class="border-t border-line px-4 py-3 text-[10px] leading-relaxed text-subtle">
            Downloads produce a plain-text demonstration invoice. PDF invoices and tax documents arrive with the billing
            API integration.
          </div>
        </AppCard>

        <AppCard>
          <SectionHeader title="Credit usage" subtitle="Breakdown this cycle" />
          <ul class="divide-y divide-line">
            <li v-for="entry in subscription.usage" :key="entry.id" class="flex items-center gap-3 py-2.5">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-muted">
                <AppIcon :name="entry.type === 'renewal' ? 'refresh' : entry.type === 'topup' ? 'plus' : 'scan'" :size="14" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-[12px] text-ink">{{ entry.description }}</p>
                <p class="text-[10px] text-subtle">{{ formatDate(entry.date) }}</p>
              </div>
              <span class="text-[12px] font-medium" :class="entry.credits > 0 ? 'text-positive' : 'text-muted'">
                {{ entry.credits > 0 ? '+' : '' }}{{ entry.credits }}
              </span>
            </li>
          </ul>
        </AppCard>
      </div>

      <aside class="space-y-4">
        <AppCard>
          <SectionHeader title="Billing details" subtitle="Account information" />
          <dl class="space-y-2 text-[12px]">
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Name</dt>
              <dd class="text-ink">{{ user.profile.fullName }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Email</dt>
              <dd class="truncate text-ink">{{ user.profile.email }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Country</dt>
              <dd class="text-ink">{{ user.country.flag }} {{ user.country.name }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-subtle">Currency</dt>
              <dd class="text-ink">{{ subscription.plan.currency }}</dd>
            </div>
          </dl>
          <AppButton class="mt-3" block size="sm" variant="secondary" to="/settings?tab=profile" icon="pencil">Edit details</AppButton>
        </AppCard>

        <AppCard>
          <SectionHeader title="Payment method" subtitle="Not connected" />
          <div class="rounded-xl border border-warning/25 bg-warning/10 p-2.5 text-[11px] leading-relaxed text-warning">
            No card or provider is attached. Checkout, refunds and dunning flows become available after integration.
          </div>
          <AppButton class="mt-3" block size="sm" variant="ghost" to="/help#contact" icon="life-buoy">Contact billing support</AppButton>
        </AppCard>

        <div class="rounded-xl border border-line bg-surface-2 p-3 text-[10px] leading-relaxed text-subtle">
          Need a refund? Billing support handles requests manually while the payment provider is not connected.
        </div>
      </aside>
    </div>
  </div>
</template>
