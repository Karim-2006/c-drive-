<script setup lang="ts">
const { setMode } = useTheme()
const user = useUserStore()

useHead({
  titleTemplate: (title) => (title ? `${title} · Rally Coach` : 'Rally Coach — AI Motion Analysis for Racket Sports')
})

onMounted(() => {
  // Apply the athlete's stored theme preference once (device-local).
  if (user.preferences?.theme) setMode(user.preferences.theme)
})
</script>

<template>
  <div class="min-h-dvh bg-bg text-ink">
    <NuxtLoadingIndicator color="#D4FF54" :height="2" :duration="2400" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ToastHost />
  </div>
</template>
