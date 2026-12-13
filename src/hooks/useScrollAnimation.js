import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { settings } from '../data/settings'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

/**
 * Pins `pinRef` while the page scrolls through `screens` viewport heights and
 * reports progress 0..1. Everything is a function of progress, so it reverses.
 */
export function useScrollAnimation({ triggerRef, pinRef, screens = 3, onUpdate, order = 0, enabled = true }) {
  const cb = useRef(onUpdate)
  cb.current = onUpdate

  useLayoutEffect(() => {
    if (!enabled) return
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerRef.current,
        pin: pinRef.current,
        start: 'top top',
        end: () => `+=${(window.innerHeight * screens) / settings.animationSpeed}`,
        invalidateOnRefresh: true,
        // higher = measured first; must follow page order because each pin adds height
        refreshPriority: order,
        onUpdate: (self) => cb.current?.(self.progress),
        onRefresh: (self) => cb.current?.(self.progress),
      })
    })
    return () => ctx.revert()
  }, [enabled, screens, order, triggerRef, pinRef])
}

/** True while the element is on (or near) screen. */
export function observeVisibility(el, set, rootMargin = '100px') {
  const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin })
  io.observe(el)
  return () => io.disconnect()
}
