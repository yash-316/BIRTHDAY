import { useSyncExternalStore } from 'react'
import { settings } from '../data/settings'
import { asset } from '../utils/device'

// One shared audio engine, so the music never restarts between sections.
let music = null
let fadeTimer = 0
const effects = {}
const last = {}
let state = { playing: false, muted: false, effectsOn: true }
const listeners = new Set()
const set = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function ensure() {
  if (music) return
  music = new Audio(asset(settings.audio.music))
  music.loop = true
  music.preload = 'auto'
  music.volume = 0
  music.addEventListener('play', () => set({ playing: true }))
  music.addEventListener('pause', () => set({ playing: false }))
  for (const [name, src] of Object.entries(settings.audio.effects)) {
    effects[name] = new Audio(asset(src))
    effects[name].preload = 'auto'
  }
  let resume = false
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resume = !music.paused
      music.pause()
      Object.values(effects).forEach((e) => e.pause())
    } else if (resume) music.play().catch(() => {})
  })
}

// Note: iOS ignores `volume`, so fades are skipped there (the files are mixed quietly).
function fade(to, then) {
  clearInterval(fadeTimer)
  const from = music.volume
  const start = performance.now()
  fadeTimer = setInterval(() => {
    const t = Math.min(1, (performance.now() - start) / settings.audio.fadeMs)
    music.volume = Math.min(1, Math.max(0, from + (to - from) * t))
    if (t === 1) {
      clearInterval(fadeTimer)
      then?.()
    }
  }, 40)
}

export const audio = {
  start() {
    ensure()
    music.play().then(() => fade(settings.audio.musicVolume)).catch(() => set({ playing: false }))
    // Unlock effects inside the same tap (needed on phones).
    Object.values(effects).forEach((e) => {
      e.muted = true
      e.play().then(() => { e.pause(); e.currentTime = 0; e.muted = false }).catch(() => { e.muted = false })
    })
  },
  toggle() {
    ensure()
    if (music.paused || !state.playing) audio.start()
    else {
      set({ playing: false })
      fade(0, () => music.pause())
    }
  },
  toggleMute() {
    ensure()
    const muted = !state.muted
    music.muted = muted
    Object.values(effects).forEach((e) => (e.muted = muted))
    set({ muted })
  },
  toggleEffects() {
    const effectsOn = !state.effectsOn
    if (!effectsOn) Object.values(effects).forEach((e) => e.pause())
    set({ effectsOn })
  },
  // Effects only play once the visitor has turned sound on.
  play(name, gap = 500) {
    const e = effects[name]
    if (!e || !state.playing || !state.effectsOn || state.muted) return
    const now = performance.now()
    if (now - (last[name] ?? -1e9) < gap) return
    last[name] = now
    e.muted = false
    e.volume = settings.audio.effectsVolume
    e.currentTime = 0
    e.play().catch(() => {})
  },
  stop(name) {
    const e = effects[name]
    if (e && !e.paused) e.pause()
    last[name] = -1e9
  },
}

export function useAudio() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}
