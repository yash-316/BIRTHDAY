import { useEffect, useRef } from 'react'
import { observeVisibility } from '../hooks/useScrollAnimation'
import { prefersReducedMotion } from '../utils/device'

/** Lightweight 2D canvas dust (and optional gentle confetti). Pauses off screen. */
export default function GoldenParticles({ count = 60, confetti = 0, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const small = window.innerWidth < 700
    const still = prefersReducedMotion()
    const colors = ['#e8c27a', '#f7f0e0', '#c98f5a', '#d9a0a8']
    const dust = Array.from({ length: Math.round(count * (small ? 0.6 : 1)) }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 2.2 + 0.6,
      s: Math.random() * 0.018 + 0.006, p: Math.random() * 6.28,
    }))
    const bits = Array.from({ length: still ? 0 : Math.round(confetti * (small ? 0.6 : 1)) }, (_, i) => ({
      x: Math.random(), y: Math.random(), s: Math.random() * 0.035 + 0.025,
      p: Math.random() * 6.28, c: colors[i % colors.length],
    }))

    const glow = document.createElement('canvas')
    glow.width = glow.height = 32
    const g = glow.getContext('2d')
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16)
    grad.addColorStop(0, 'rgba(255,236,190,1)')
    grad.addColorStop(0.25, 'rgba(232,194,122,.75)')
    grad.addColorStop(1, 'rgba(232,194,122,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 32, 32)

    let w = 0, h = 0, raf = 0, visible = true
    const draw = (ms) => {
      const t = ms / 1000
      ctx.clearRect(0, 0, w, h)
      for (const d of dust) {
        const y = (((d.y - t * d.s) % 1) + 1) % 1
        const x = d.x + Math.sin(t * 0.3 + d.p) * 0.015
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.8 + d.p))
        const size = d.r * 7
        ctx.drawImage(glow, x * w - size / 2, y * h - size / 2, size, size)
      }
      ctx.globalAlpha = 0.75
      for (const b of bits) {
        const y = (b.y + t * b.s) % 1
        ctx.save()
        ctx.translate((b.x + Math.sin(t * 0.7 + b.p) * 0.025) * w, y * h)
        ctx.rotate(t + b.p)
        ctx.fillStyle = b.c
        ctx.fillRect(-3, -5 * Math.cos(t * 2 + b.p), 6, 10 * Math.cos(t * 2 + b.p))
        ctx.restore()
      }
      if (visible && !still) raf = requestAnimationFrame(draw)
    }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (still) draw(0)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    const stop = observeVisibility(canvas, (v) => {
      visible = v
      cancelAnimationFrame(raf)
      if (v) raf = requestAnimationFrame(draw)
    })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      stop()
    }
  }, [count, confetti])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
