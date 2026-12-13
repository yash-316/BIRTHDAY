import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import PromiseHighlight from './PromiseHighlight'
import GoldenParticles from './GoldenParticles'
import { useScrollAnimation } from '../hooks/useScrollAnimation'
import { audio } from '../hooks/useAudio'
import { letter } from '../data/letter'
import { prefersReducedMotion, range, smooth } from '../utils/device'

const STYLE = {
  salutation: 'text-[1.45em] font-bold',
  text: '',
  bold: 'text-[1.15em] font-bold',
  sign: 'mt-10!',
  name: 'mt-0! text-[1.25em] font-bold',
}

function Paper({ items, className = '' }) {
  return (
    <div className={`paper font-hand ${className}`}>
      {items.map((p, i) => (
        <p key={i} className={`ink ${STYLE[p.type]}`}>{p.text}</p>
      ))}
    </div>
  )
}

function Envelope({ innerRef }) {
  return (
    <div ref={innerRef} className="envelope" aria-hidden="true">
      <div className="env-back" />
      <div className="env-letter">
        <div className="fold fold-top" />
        <div className="fold fold-mid"><span className="font-hand">Dear Papa,</span></div>
        <div className="fold fold-bottom" />
      </div>
      <div className="env-front">
        <p className="env-line font-hand">{letter.envelopeLine}</p>
      </div>
      <div className="env-flap" />
      <div className="seal">
        <span className="seal-half seal-l" />
        <span className="seal-half seal-r" />
        <span className="seal-mark">♥</span>
      </div>
    </div>
  )
}

/** Scene four: envelope, unfolding letter, the promise, and the rest of the letter. */
export default function LetterReveal() {
  const section = useRef(null)
  const pin = useRef(null)
  const env = useRef(null)
  const head = useRef(null)
  const sheets = useRef(null)
  const last = useRef(0)
  const still = prefersReducedMotion()

  const promiseAt = letter.paragraphs.findIndex((p) => p.type === 'promise')
  const before = promiseAt < 0 ? letter.paragraphs : letter.paragraphs.slice(0, promiseAt)
  const after = promiseAt < 0 ? [] : letter.paragraphs.slice(promiseAt + 1)

  const update = (p) => {
    const el = env.current
    const v = {
      '--approach': smooth(p, 0, 0.22),
      '--seal': smooth(p, 0.22, 0.34),
      '--flap': smooth(p, 0.34, 0.5),
      '--rise': smooth(p, 0.52, 0.7),
      '--unfold': smooth(p, 0.72, 0.9),
      '--leave': smooth(p, 0.92, 1),
    }
    for (const [k, val] of Object.entries(v)) el.style.setProperty(k, val)
    el.classList.toggle('flap-open', v['--flap'] > 0.5)
    head.current.style.opacity = 1 - range(p, 0.34, 0.5)
    if (last.current < 0.23 && p >= 0.23) audio.play('letter', 2000)
    last.current = p
  }
  useScrollAnimation({ triggerRef: section, pinRef: pin, screens: 3, order: 2, onUpdate: update, enabled: !still })

  // handwriting appears paragraph by paragraph, and reverses on the way back up
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.ink').forEach((el) => {
        gsap.fromTo(el, { '--ink': 0, y: 24 }, { '--ink': 1, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 58%', scrub: 0.6 } })
      })
    }, sheets)
    return () => ctx.revert()
  }, [still])

  return (
    <div className="letter-scene relative">
      <section ref={section} aria-label={letter.heading}>
        <div ref={pin} className="relative flex h-screen flex-col items-center overflow-hidden" style={{ height: '100lvh' }}>
          <GoldenParticles count={55} />
          <header ref={head} className="relative z-10 px-6 pt-[9svh] text-center">
            <h2 className="gold-glow font-serif text-[clamp(2.2rem,6vw,4.4rem)] leading-tight text-gold">{letter.heading}</h2>
            <p className="mx-auto mt-3 max-w-xl font-serif text-[clamp(1.05rem,2.3vw,1.45rem)] italic text-ivory/85">{letter.subtitle}</p>
          </header>
          <div className="env-wrap">
            <Envelope innerRef={env} />
          </div>
        </div>
      </section>

      <div ref={sheets}>
        <div className="px-4 pt-[12svh] pb-[10svh]">
          <Paper items={before} />
        </div>
        {promiseAt >= 0 && <PromiseHighlight text={letter.paragraphs[promiseAt].text} />}
        <div className="px-4 pt-[10svh] pb-[18svh]">
          <Paper items={after} />
        </div>
      </div>
    </div>
  )
}
