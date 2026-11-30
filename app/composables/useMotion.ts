import { onMounted, ref, watch, type Ref } from 'vue'

/**
 * Lightweight animation helpers built on anime.js.
 * All helpers no-op when reduced motion is requested or during SSR.
 */
export function useMotion() {
  const { reducedMotion } = useResponsive()

  function canAnimate() {
    return import.meta.client && !reducedMotion.value
  }

  async function animate(targets: unknown, params: Record<string, unknown>) {
    if (!canAnimate()) return null
    const anime = (await import('animejs')).default
    return anime({ targets: targets as never, ...params })
  }

  function staggerReveal(selector: string, delay = 60) {
    if (!canAnimate()) return
    const elements = typeof document !== 'undefined' ? document.querySelectorAll(selector) : []
    if (!elements.length) return
    void animate(elements, {
      translateY: [14, 0],
      opacity: [0, 1],
      duration: 620,
      delay: (el: Element, i: number) => i * delay,
      easing: 'cubicBezier(0.22, 1, 0.36, 1)'
    })
  }

  return { canAnimate, animate, staggerReveal, reducedMotion }
}

/** Animates a number towards its target (used by dashboard KPI cards). */
export function useCountUp(target: Ref<number> | (() => number), options: { duration?: number; decimals?: number } = {}) {
  const { reducedMotion } = useResponsive()
  const read = () => (typeof target === 'function' ? target() : target.value)
  const value = ref(read())

  function run() {
    const end = read()
    if (!import.meta.client || reducedMotion.value) {
      value.value = end
      return
    }
    const start = value.value
    if (start === end) return
    const startedAt = performance.now()
    const duration = options.duration ?? 1000
    const decimals = options.decimals ?? 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = start + (end - start) * eased
      value.value = decimals ? Number(next.toFixed(decimals)) : Math.round(next)
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  onMounted(run)
  watch(read, run)

  return value
}
