// One place to talk to the smooth-scroll engine.
let lenis = null
export const setLenis = (l) => (lenis = l)

export function scrollLock(on) {
  document.documentElement.classList.toggle('scroll-locked', on)
  if (on) lenis?.stop()
  else lenis?.start()
}

export function jumpToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}
