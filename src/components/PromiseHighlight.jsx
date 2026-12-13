import { useRef } from 'react'
import GoldenParticles from './GoldenParticles'
import { useScrollAnimation } from '../hooks/useScrollAnimation'
import { letter } from '../data/letter'
import { prefersReducedMotion, range, smooth } from '../utils/device'

// Deliberately symbolic: a sealed scroll of intent, not any company's letter.
function OfferArt() {
  return (
    <svg viewBox="0 0 160 190" className="offer-art" role="img" aria-label="A letter tied with a golden ribbon, symbolising the goal">
      <defs>
        <linearGradient id="rib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f9e2a8" />
          <stop offset=".5" stopColor="#d9a94f" />
          <stop offset="1" stopColor="#f4d58d" />
        </linearGradient>
      </defs>
      <rect x="22" y="8" width="116" height="152" rx="6" fill="#f9f2e2" />
      <path d="M80 26 l5 12 13 1 -10 9 3 13 -11 -7 -11 7 3 -13 -10 -9 13 -1z" fill="url(#rib)" />
      <path d="M40 78h80M40 90h80M40 102h58M40 134h62M40 146h44" stroke="#c7b594" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 112h116v14H22z" fill="url(#rib)" />
      <path d="M76 126 l-18 52 12 -6 7 14 10 -56z M86 126 l20 50 -13 -5 -6 13 -9 -54z" fill="url(#rib)" />
      <path d="M80 119 C58 96 40 112 52 125 C60 133 74 126 80 119 C86 126 100 133 108 125 C120 112 102 96 80 119z" fill="url(#rib)" />
      <circle cx="80" cy="120" r="9" fill="#f4d58d" />
    </svg>
  )
}

/** The promise gets its own held moment: scrolling reveals it slowly, word by word. */
export default function PromiseHighlight({ text }) {
  const section = useRef(null)
  const pin = useRef(null)
  const still = prefersReducedMotion()
  const words = text.split(' ')

  const update = (p) => {
    const root = pin.current
    root.style.setProperty('--dim', smooth(p, 0, 0.12))
    const spans = root.querySelectorAll('.word')
    const at = range(p, 0.08, 0.62) * (spans.length + 2)
    spans.forEach((s, i) => (s.style.opacity = 0.07 + 0.93 * range(at - i, 0, 2)))
    root.style.setProperty('--art', smooth(p, 0.6, 0.72))
    root.style.setProperty('--title', smooth(p, 0.72, 0.84))
  }
  useScrollAnimation({ triggerRef: section, pinRef: pin, screens: 3.4, order: 1, onUpdate: update, enabled: !still })

  return (
    <section ref={section}>
      <div ref={pin} className={`promise ${still ? 'is-still' : ''}`}>
        <div className="promise-dim" />
        <div className="promise-dust"><GoldenParticles count={45} /></div>
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
          <p className="promise-text font-hand">
            {words.map((w, i) => (
              <span key={i}><span className="word">{w}</span> </span>
            ))}
          </p>
          <div className="promise-art"><OfferArt /></div>
          <div className="promise-title">
            <h3 className="font-serif text-[clamp(1.5rem,4vw,2.5rem)] text-gold">{letter.promiseTitle}</h3>
            <p className="mx-auto mt-2 max-w-xl font-serif text-[clamp(1.02rem,2.2vw,1.35rem)] italic text-ivory/80">{letter.promiseNote}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
