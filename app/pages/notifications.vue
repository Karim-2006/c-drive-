<script setup lang="ts">
import { computed, ref } from 'vue'
import { relativeTime } from '~/utils/format'
import type { NotificationCategory } from '~/types'

definePageMeta({ layout: 'dashboard' })
useHead({ title: 'Notifications' })

const notifications = useNotificationStore()
const toast = useToast()

const categories: { id: NotificationCategory | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'All', icon: 'bell' },
  { id: 'analysis', label: 'Analysis', icon: 'scan' },
  { id: 'training', label: 'Training', icon: 'dumbbell' },
  { id: 'subscription', label: 'Subscription', icon: 'credit-card' },
  { id: 'payment', label: 'Payments', icon: 'wallet' },
  { id: 'credits', label: 'Credits', icon: 'zap' },
  { id: 'achievement', label: 'Achievements', icon: 'trophy' },
  { id: 'system', label: 'System', icon: 'cpu' }
]

const meta: Record<NotificationCategory, { icon: string; class: string }> = {
  analysis: { icon: 'scan', class: 'border-lime/25 bg-lime-soft text-lime-text' },
  training: { icon: 'dumbbell', class: 'border-info/25 bg-info/10 text-info' },
  subscription: { icon: 'credit-card', class: 'border-line bg-surface-2 text-muted' },
  payment: { icon: 'wallet', class: 'border-positive/25 bg-positive/10 text-positive' },
  credits: { icon: 'zap', class: 'border-warning/25 bg-warning/10 text-warning' },
  achievement: { icon: 'trophy', class: 'border-warning/25 bg-warning/10 text-warning' },
  system: { icon: 'cpu', class: 'border-line bg-surface-2 text-muted' }
}

const unread = computed(() => notifications.unreadCount)

function markAll() {
  notifications.markAllRead()
  toast.success('All notifications marked read')
}

function toggleRead(id: string, read: boolean) {
  read ? notifications.markUnread(id) : notifications.markRead(id)
}

const counts = computed(() => notifications.categories)
</script>

<template>
  <div>
    <PageHeader eyebrow="Inbox" title="Notifications" description="Analysis results, training reminders, billing and achievements.">
      <template #actions>
        <AppBadge v-if="unread" variant="lime">{{ unread }} unread</AppBadge>
        <AppButton size="sm" variant="secondary" icon="check-check" :disabled="!unread" @click="markAll">Mark all read</AppButton>
      </template>
    </PageHeader>

    <div class="mb-4 flex flex-wrap items-center gap-2">
      <div class="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
          :class="notifications.filter === category.id ? 'border-lime/45 bg-lime-soft text-lime-text' : 'border-line bg-surface text-muted hover:text-ink'"
          @click="notifications.filter = category.id"
        >
          <AppIcon :name="category.icon" :size="12" />
          {{ category.label }}
          <span v-if="category.id !== 'all' && counts.get(category.id as NotificationCategory)" class="text-[9px] text-subtle">
            {{ counts.get(category.id as NotificationCategory) }}
          </span>
        </button>
      </div>
      <button
        type="button"
        class="ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
        :class="notifications.onlyUnread ? 'border-lime/45 bg-lime-soft text-lime-text' : 'border-line bg-surface text-muted'"
        :aria-pressed="notifications.onlyUnread"
        @click="notifications.onlyUnread = !notifications.onlyUnread"
      >
        <AppIcon name="filter" :size="12" />
        Unread only
      </button>
    </div>

    <div class="mb-4 flex items-start gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2 text-[10px] leading-relaxed text-subtle">
      <AppIcon name="info" :size="13" class="mt-0.5 shrink-0" />
      <p>Notification fixtures are demonstration events. Delivery, grouping and read state will be handled by the notifications API.</p>
    </div>

    <AppEmptyState
      v-if="!notifications.filtered.length"
      icon="bell"
      title="Nothing here"
      :description="notifications.onlyUnread ? 'You are all caught up.' : 'No notifications in this category yet.'"
    >
      <AppButton v-if="notifications.onlyUnread" variant="secondary" icon="refresh" @click="notifications.onlyUnread = false">Show all</AppButton>
      <AppButton v-else to="/dashboard" icon="home">Back to dashboard</AppButton>
    </AppEmptyState>

    <ul v-else class="space-y-2">
      <li
        v-for="item in notifications.filtered"
        :key="item.id"
        class="rc-card p-3 transition"
        :class="!item.read ? 'border-lime/25 bg-lime-soft/10' : ''"
      >
        <div class="flex items-start gap-3">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border" :class="meta[item.category].class">
            <AppIcon :name="meta[item.category].icon" :size="16" />
          </span>

          <div class="min-w-0 flex-1">
            <div class="flex items-start gap-2">
              <p class="text-[13px] font-medium" :class="item.read ? 'text-muted' : 'text-ink'">{{ item.title }}</p>
              <span v-if="!item.read" class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" aria-label="Unread" />
            </div>
            <p class="mt-0.5 text-[11px] leading-relaxed text-subtle">{{ item.body }}</p>
            <div class="mt-2 flex flex-wrap items-center gap-2">
              <span class="text-[10px] text-subtle">{{ relativeTime(item.createdAt) }}</span>
              <DemoBadge v-if="item.isDemo" label="Demo" compact />
              <NuxtLink
                v-if="item.href"
                :to="item.href"
                class="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-lime-text hover:underline"
                @click="notifications.markRead(item.id)"
              >
                {{ item.actionLabel || 'Open' }}
                <AppIcon name="arrow-right" :size="11" />
              </NuxtLink>
            </div>
          </div>

          <div class="flex shrink-0 flex-col gap-1">
            <button
              type="button"
              class="grid h-8 w-8 place-items-center rounded-lg text-subtle transition hover:bg-surface-2 hover:text-ink"
              :aria-label="item.read ? 'Mark as unread' : 'Mark as read'"
              @click="toggleRead(item.id, item.read)"
            >
              <AppIcon :name="item.read ? 'mail' : 'check'" :size="14" />
            </button>
            <button
              type="button"
              class="grid h-8 w-8 place-items-center rounded-lg text-subtle transition hover:bg-negative/10 hover:text-negative"
              aria-label="Dismiss notification"
              @click="notifications.remove(item.id)"
            >
              <AppIcon name="x" :size="14" />
            </button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
