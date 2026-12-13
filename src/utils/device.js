export const asset = (p) => (/^(https?:|data:|blob:)/.test(p) ? p : import.meta.env.BASE_URL + p)

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function hasWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

// 'high' desktop, 'medium' phones, 'lite' = illustrated fallback.
// Add ?lite or ?3d to the address to force either one.
export function detectTier() {
  const q = new URLSearchParams(window.location.search)
  if (q.has('lite')) return 'lite'
  const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 800
  if (q.has('3d')) return mobile ? 'medium' : 'high'
  const weak = (navigator.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2
  if (prefersReducedMotion() || weak || !hasWebGL()) return 'lite'
  return mobile ? 'medium' : 'high'
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v))
export const range = (p, a, b) => clamp01((p - a) / (b - a))
export const smooth = (p, a, b) => {
  const t = range(p, a, b)
  return t * t * (3 - 2 * t)
}
export const lerp = (a, b, t) => a + (b - a) * t
