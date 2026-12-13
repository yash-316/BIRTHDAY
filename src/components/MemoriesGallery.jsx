import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import PhotoLightbox from './PhotoLightbox'
import GoldenParticles from './GoldenParticles'
import { useScrollAnimation } from '../hooks/useScrollAnimation'
import { audio } from '../hooks/useAudio'
import { memories } from '../data/memories'
import { asset, lerp, prefersReducedMotion } from '../utils/device'

const TILT = [-3.2, 2.4, -1.6, 3, -2.4, 1.8]

function Card({ memory, index, onOpen }) {
  return (
    <figure className="memory-card" style={{ '--tilt': `${TILT[index % TILT.length]}deg` }}>
      <button type="button" onClick={(e) => onOpen(index, e.currentTarget)} aria-label={`Open photo ${index + 1}${memory.caption ? `: ${memory.caption}` : ''}`}>
        <span className="memory-photo">
          <img src={asset(memory.src)} alt={memory.caption || `Family photo ${index + 1}`} loading="lazy" decoding="async" style={{ objectPosition: memory.position || 'center' }} />
          <span className="aperture" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--a': `${i * 45}deg` }} />)}
          </span>
          <span className="flash" aria-hidden="true" />
        </span>
        <figcaption>{memory.caption || ' '}</figcaption>
      </button>
    </figure>
  )
}

/** Scene three: scroll down, and the memories travel from left to right. */
export default function MemoriesGallery() {
  const section = useRef(null)
  const pin = useRef(null)
  const track = useRef(null)
  const lastProgress = useRef(0)
  const opener = useRef(null)
  const [open, setOpen] = useState(null)
  const [still] = useState(prefersReducedMotion)

  // Lay cards out right-to-left, so the track moves rightwards and new ones arrive from the left.
  const layout = useCallback((p) => {
    lastProgress.current = p
    const el = track.current
    if (!el) return
    const cards = [...el.querySelectorAll('.memory-card')]
    if (!cards.length) return
    const vw = pin.current.clientWidth
    const centre = (c) => c.offsetLeft + c.offsetWidth / 2
    const from = vw / 2 - centre(cards[0])
    const to = vw / 2 - centre(cards[cards.length - 1])
    const x = lerp(from, to, p)
    el.style.transform = `translate3d(${x}px,0,0)`
    const onScreen = pin.current.getBoundingClientRect().top < window.innerHeight * 0.45
    cards.forEach((card) => {
      const d = (centre(card) + x - vw / 2) / vw // -0.5 .. 0.5 across the screen
      const focus = Math.max(0, 1 - Math.abs(d) * 2.4)
      card.style.setProperty('--scale', 0.88 + focus * 0.18)
      card.style.setProperty('--par', `${d * -26}px`)
      card.style.setProperty('--lift', `${Math.abs(d) * 24}px`)
      card.style.zIndex = Math.round(focus * 10)
      if (onScreen && Math.abs(d) < 0.46 && !card.classList.contains('revealed')) {
        card.classList.add('revealed')
        audio.play('shutter', 260)
      }
    })
  }, [])

  useScrollAnimation({ triggerRef: section, pinRef: pin, screens: Math.max(2, memories.length * 0.55), order: 3, onUpdate: layout, enabled: !still })

  useEffect(() => {
    if (still) return track.current.querySelectorAll('.memory-card').forEach((c) => c.classList.add('revealed'))
    // the first card should open as the section arrives, before pinning starts
    const io = new IntersectionObserver(([e]) => e.isIntersecting && layout(lastProgress.current), { threshold: [0.2, 0.55, 0.8] })
    io.observe(pin.current)
    return () => io.disconnect()
  }, [still, layout])

  useLayoutEffect(() => {
    if (still) return
    const ro = new ResizeObserver(() => layout(lastProgress.current))
    ro.observe(pin.current)
    ro.observe(track.current)
    return () => ro.disconnect()
  }, [still, layout])

  const onOpen = (i, el) => {
    opener.current = el
    setOpen(i)
  }
  const close = useCallback(() => {
    setOpen(null)
    opener.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section ref={section} aria-label="Family memories" className="bg-midnight">
      <div ref={pin} className={`gallery-stage relative flex flex-col overflow-hidden ${still ? 'is-still' : ''}`}>
        <GoldenParticles count={35} />
        <header className="relative z-10 px-6 pt-[8svh] text-center">
          <h2 className="font-serif text-[clamp(2rem,5.5vw,4.2rem)] leading-tight text-gold">A Lifetime of Beautiful Memories</h2>
          <p className="mx-auto mt-3 max-w-2xl font-serif text-[clamp(1.05rem,2.2vw,1.45rem)] italic text-ivory/80">
            Every picture holds a story, and every story reminds us how lucky we are to have you.
          </p>
        </header>
        <div className="relative flex min-h-0 flex-1 items-center">
          <div ref={track} className="memory-track">
            {memories.map((m, i) => (
              <Card key={m.src + i} memory={m} index={i} onOpen={onOpen} />
            ))}
          </div>
        </div>
        <p className="relative pb-20 text-center sm:pb-6 text-xs tracking-[0.3em] text-ivory/45 uppercase">Tap a photo to hold on to it</p>
      </div>
      <PhotoLightbox index={open} onChange={setOpen} onClose={close} />
    </section>
  )
}
