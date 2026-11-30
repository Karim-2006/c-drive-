import type { ThemeMode } from '~/types'

/** Theme facade over @nuxtjs/color-mode (dark / light / system). */
export function useTheme() {
  const colorMode = useColorMode()
  const user = useUserStore()

  const mode = computed<ThemeMode>(() => (colorMode.preference as ThemeMode) ?? 'system')
  const isDark = computed(() => colorMode.value === 'dark')
  const label = computed(() => (mode.value === 'system' ? 'System' : isDark.value ? 'Dark' : 'Light'))

  function setMode(next: ThemeMode) {
    colorMode.preference = next
    if (user.preferences.theme !== next) user.updatePreferences({ theme: next })
  }

  function toggle() {
    const order: ThemeMode[] = ['dark', 'light', 'system']
    const index = order.indexOf(mode.value)
    setMode(order[(index + 1) % order.length] ?? 'dark')
  }

  const nextIcon = computed(() => (mode.value === 'dark' ? 'moon' : mode.value === 'light' ? 'sun' : 'monitor'))

  return { colorMode, mode, isDark, label, nextIcon, setMode, toggle }
}
