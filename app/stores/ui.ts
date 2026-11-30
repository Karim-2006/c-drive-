import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface Toast {
  id: number
  title: string
  description?: string
  variant: 'success' | 'error' | 'info'
  timeout: number
}

let toastId = 0

export const useUiStore = defineStore('ui', () => {
  const toasts = ref<Toast[]>([])
  const mobileMenuOpen = ref(false)
  const installPromptAvailable = ref(false)
  const installDismissed = ref(false)
  let installEvent: any = null

  const hasToasts = computed(() => toasts.value.length > 0)

  function toast(payload: Omit<Toast, 'id' | 'timeout'> & { timeout?: number }) {
    const id = ++toastId
    const toastItem: Toast = { id, timeout: payload.timeout ?? 4200, ...payload }
    toasts.value = [...toasts.value, toastItem]
    if (import.meta.client) {
      setTimeout(() => dismissToast(id), toastItem.timeout)
    }
    return id
  }

  function dismissToast(id: number) {
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  function openMobileMenu() {
    mobileMenuOpen.value = true
  }

  function closeMobileMenu() {
    mobileMenuOpen.value = false
  }

  function captureInstallPrompt(event: Event) {
    event.preventDefault()
    installEvent = event
    installPromptAvailable.value = true
  }

  async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (installEvent?.prompt) {
      installEvent.prompt()
      const choice = await installEvent.userChoice
      installEvent = null
      installPromptAvailable.value = false
      return choice?.outcome === 'accepted' ? 'accepted' : 'dismissed'
    }
    // iOS Safari has no install prompt API; guide the user instead.
    toast({
      title: 'Install Rally Coach',
      description: 'Use your browser menu → “Add to Home Screen”.',
      variant: 'info'
    })
    installDismissed.value = true
    return 'unavailable'
  }

  return {
    toasts,
    hasToasts,
    mobileMenuOpen,
    installPromptAvailable,
    installDismissed,
    toast,
    dismissToast,
    openMobileMenu,
    closeMobileMenu,
    captureInstallPrompt,
    promptInstall
  }
})
