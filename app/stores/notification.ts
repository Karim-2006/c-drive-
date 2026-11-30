import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { AppNotification, NotificationCategory } from '~/types'
import { demoNotifications } from '~/data/demo/notifications'

export const useNotificationStore = defineStore('notification', () => {
  const items = ref<AppNotification[]>([...demoNotifications])
  const filter = ref<NotificationCategory | 'all'>('all')
  const onlyUnread = ref(false)

  const unreadCount = computed(() => items.value.filter((item) => !item.read).length)
  const hasUnread = computed(() => unreadCount.value > 0)

  const filtered = computed(() => {
    return items.value
      .filter((item) => filter.value === 'all' || item.category === filter.value)
      .filter((item) => !onlyUnread.value || !item.read)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  })

  const categories = computed(() => {
    const counts = new Map<NotificationCategory, number>()
    items.value.forEach((item) => counts.set(item.category, (counts.get(item.category) ?? 0) + 1))
    return counts
  })

  function markRead(id: string) {
    items.value = items.value.map((item) => (item.id === id ? { ...item, read: true } : item))
  }

  function markUnread(id: string) {
    items.value = items.value.map((item) => (item.id === id ? { ...item, read: false } : item))
  }

  function markAllRead() {
    items.value = items.value.map((item) => ({ ...item, read: true }))
  }

  function remove(id: string) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function push(notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) {
    items.value = [
      {
        id: `n-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        read: false,
        ...notification
      },
      ...items.value
    ]
  }

  return { items, filter, onlyUnread, unreadCount, hasUnread, filtered, categories, markRead, markUnread, markAllRead, remove, push }
})
