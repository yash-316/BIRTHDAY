import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import BirthdayIntro from './BirthdayIntro'
import FamilyIllustration from './FamilyIllustration'
import GoldenParticles from './GoldenParticles'
import { observeVisibility, useScrollAnimation } from '../hooks/useScrollAnimation'
import { audio } from '../hooks/useAudio'
import { settings } from '../data/settings'
import { range, smooth } from '../utils/device'

const FamilyScene = lazy(() => import('./FamilyScene'))

const fade = (p, inA, inB, outA = 2, outB = 3) => smooth(p, inA, inB) * (1 - smooth(p, outA, outB))

/** Scenes one and two: the titles, then the scroll-directed cake cutting. */
export default function FamilyCelebration({ tier, playKey, onLite }) {
  const section = useRef(null)
  const pin = useRef(null)
  const progress = useRef(0)
  const previous = useRef(0)
  const intro = useRef(null)
  const hint = useRef(null)
  const shout = useRef(null)
  const moment = useRef(null)
  const curtain = useRef(null)
  const lite = useRef(null)
  const [active, setActive] = useState(true)

  useEffect(() => observeVisibility(section.current, setActive), [])

  const update = useCallback((p) => {
    progress.current = p
    const set = (el, o, y = 0) => {
      if (!el) return
      el.style.opacity = o
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
      el.style.transform = `translate3d(0, ${y}px, 0)`
    }
    set(intro.current, 1 - range(p, 0.004, 0.07))
    set(hint.current, 1 - range(p, 0.002, 0.03))
    set(shout.current, fade(p, 0.66, 0.71, 0.79, 0.83), (1 - smooth(p, 0.66, 0.73)) * 40)
    set(moment.current, fade(p, 0.83, 0.89), (1 - smooth(p, 0.83, 0.91)) * 30)
    set(curtain.current, smooth(p, 0.965, 1))

    const s = lite.current?.style
    if (s) {
      s.setProperty('--clap', smooth(p, 0.2, 0.27))
      s.setProperty('--knife', smooth(p, 0.4, 0.66))
      s.setProperty('--cut', smooth(p, 0.62, 0.73))
      s.setProperty('--slice', smooth(p, 0.73, 0.81))
      s.setProperty('--cheer', smooth(p, 0.8, 0.87))
      s.setProperty('--zoom', 1 + smooth(p, 0.2, 0.45) * 0.14 - smooth(p, 0.8, 1) * 0.14)
      lite.current.classList.toggle('is-clapping', p > 0.22)
      lite.current.classList.toggle('is-party', p > 0.68)
    }

    // sound cues (only when scrolling forward)
    const before = previous.current
    if (p > 0.23 && p < 0.99 && p > before && before < 0.6) audio.play('clap', 3000)
    if (before < 0.69 && p >= 0.69) {
      audio.play('cake', 4000)
      audio.play('clap', 2000)
    }
    if (p < 0.2 || p >= 0.999) audio.stop('clap')
    previous.current = p
  }, [])

  useScrollAnimation({ triggerRef: section, pinRef: pin, screens: 5.5, order: 4, onUpdate: update })

  return (
    <section ref={section} aria-label="The birthday celebration">
      <div ref={pin} className="relative h-screen w-full overflow-hidden bg-midnight" style={{ height: '100lvh' }}>
        {tier === 'lite' ? (
          <div ref={lite} className="lite-scene absolute inset-0">
            <div className="lite-banner">Happy Birthday {settings.fatherName}</div>
            <div className="fairy-string" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: `${i * -0.3}s` }} />)}</div>
            <FamilyIllustration className="lite-family" />
            <GoldenParticles count={40} />
            <div className="lite-confetti"><GoldenParticles count={0} confetti={90} /></div>
          </div>
        ) : (
          <div className="absolute inset-0">
            <Suspense fallback={null}>
              <FamilyScene target={progress} tier={tier} active={active} onLost={onLite} />
            </Suspense>
          </div>
        )}
        <div className="vignette pointer-events-none absolute inset-0" />

        <div ref={shout} aria-live="polite" className="stage-bottom scrim invisible absolute inset-x-0 px-5 pb-20 text-center sm:pb-12">
          <p className="gold-glow font-serif text-[clamp(2.6rem,8vw,6.5rem)] font-semibold italic leading-tight text-gold">
            Happy Birthday, {settings.fatherName}!
          </p>
        </div>
        <div ref={moment} className="stage-bottom scrim invisible absolute inset-x-0 px-6 pb-20 text-center">
          <p className="mx-auto max-w-3xl font-serif text-[clamp(1.6rem,4.4vw,3rem)] italic leading-snug text-ivory [text-shadow:0_2px_18px_#000]">
            The most beautiful moments in life are the ones we share together.
          </p>
        </div>
        <div ref={curtain} className="invisible absolute inset-0 bg-midnight" />

        <BirthdayIntro playKey={playKey} overlayRef={intro} hintRef={hint} />
      </div>
    </section>
  )
}
