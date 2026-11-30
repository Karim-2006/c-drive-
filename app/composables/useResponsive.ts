/** Shared breakpoint helpers — components read these instead of duplicating queries. */
export function useResponsive() {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)')
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isWide = useMediaQuery('(min-width: 1280px)')
  const isTouch = useMediaQuery('(hover: none)')
  const prefersReducedMotion = usePreferredReducedMotion()

  const isSmallPhone = useMediaQuery('(max-width: 359px)')

  return {
    isMobile,
    isTablet,
    isDesktop,
    isWide,
    isTouch,
    isSmallPhone,
    reducedMotion: computed(() => prefersReducedMotion.value === 'reduce')
  }
}
