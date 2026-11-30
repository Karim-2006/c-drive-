export default defineNuxtPlugin(() => {
  const ui = useUiStore()

  window.addEventListener('beforeinstallprompt', (event) => {
    ui.captureInstallPrompt(event)
  })

  window.addEventListener('appinstalled', () => {
    ui.installPromptAvailable = false
    ui.toast({ title: 'Rally Coach installed', description: 'Launch it from your home screen.', variant: 'success' })
  })
})
