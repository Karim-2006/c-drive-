/**
 * Universal motion directives.
 * - v-reveal : staggered scroll reveal (anime.js, client only)
 * - v-tilt   : subtle 3D pointer tilt for cards (fine pointers only)
 * Both are no-ops during SSR and respect prefers-reduced-motion.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let animeModule: Promise<{ animate: (params: Record<string, unknown>) => unknown }> | null = null
  const loadAnime = () =>
    (animeModule ??= import('animejs').then((mod) => {
      const anyMod = mod as unknown as { default?: unknown }
      if (typeof anyMod.default === 'function') return { animate: anyMod.default as never }
      return { animate: mod as unknown as never }
    }))

  const reduceMotion = () =>
    import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  nuxtApp.vueApp.directive('reveal', {
    getSSRProps: () => ({}),
    mounted(el: HTMLElement, binding) {
      if (!import.meta.client) return
      el.setAttribute('data-reveal', '')
      if (reduceMotion()) {
        el.classList.add('is-revealed')
        return
      }
      const bindingValue = binding.value as { delay?: number; stagger?: boolean } | number | undefined
      const delay = typeof bindingValue === 'number' ? bindingValue : (bindingValue?.delay ?? 0)
      const stagger = typeof bindingValue === 'object' && Boolean(bindingValue?.stagger)

      const observer = new IntersectionObserver(
        async (entries) => {
          const entry = entries[0]
          if (!entry?.isIntersecting) return
          observer.unobserve(el)
          const anime = await loadAnime()
          const targets = stagger ? Array.from(el.children) : el
          el.classList.add('is-revealed')
          void anime.animate({
            targets: targets as never,
            translateY: [18, 0],
            opacity: [0, 1],
            duration: 700,
            delay: (_target: unknown, index: number) => delay + index * 70,
            easing: 'cubicBezier(0.22, 1, 0.36, 1)'
          })
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      )
      observer.observe(el)
      ;(el as HTMLElement & { __revealObserver?: IntersectionObserver }).__revealObserver = observer
    },
    unmounted(el: HTMLElement & { __revealObserver?: IntersectionObserver }) {
      el.__revealObserver?.disconnect()
    }
  })

  nuxtApp.vueApp.directive('tilt', {
    getSSRProps: () => ({}),
    mounted(el: HTMLElement, binding) {
      if (!import.meta.client || reduceMotion()) return
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
      const max = Number(binding.value ?? 6) || 6
      el.style.transformStyle = 'preserve-3d'
      el.style.willChange = 'transform'

      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        el.style.transition = 'transform 120ms ease-out'
        el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`
      }
      const onLeave = () => {
        el.style.transition = 'transform 420ms cubic-bezier(0.22,1,0.36,1)'
        el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)'
      }

      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', onLeave)
      ;(el as HTMLElement & { __tiltCleanup?: () => void }).__tiltCleanup = () => {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
      }
    },
    unmounted(el: HTMLElement & { __tiltCleanup?: () => void }) {
      el.__tiltCleanup?.()
    }
  })
})
