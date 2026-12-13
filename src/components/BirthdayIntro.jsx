import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ChevronDown } from 'lucide-react'
import GoldenParticles from './GoldenParticles'
import { settings } from '../data/settings'
import { prefersReducedMotion } from '../utils/device'

const Letters = ({ text }) =>
  [...text].map((c, i) => (
    <span key={i} className="intro-letter inline-block">{c === ' ' ? ' ' : c}</span>
  ))

/**
 * The opening titles. Sits on top of the celebration scene and dissolves into it.
 * `playKey` changes when the story starts or is replayed.
 */
export default function BirthdayIntro({ playKey, overlayRef, hintRef }) {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (!playKey) return
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      tl.set(['.intro-veil', '.intro-titles'], { opacity: 1 })
        .set('.intro-zoom', { scale: 1 })
        .fromTo('.intro-dust', { opacity: 0 }, { opacity: 1, duration: 2.2 }, 0.3)
        .fromTo('.intro-glow', { opacity: 0 }, { opacity: 1, duration: 3 }, 0.8)
        .fromTo('.intro-letter',
          { opacity: 0, y: reduced ? 0 : 34, filter: 'blur(10px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.11, ease: 'power3.out' }, 1.4)
        .fromTo('.intro-sub', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.3 }, 3.6)
        .to('.intro-zoom', { scale: reduced ? 1 : 1.13, duration: 8, ease: 'sine.inOut' }, 1.4)
        .to('.intro-titles', { opacity: 0, filter: 'blur(8px)', duration: 1.6 }, 8.4)
        .to('.intro-veil', { opacity: 0, duration: 2.4, ease: 'power1.inOut' }, 8.8)
        .fromTo('.intro-hint', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 5)
      tl.timeScale(settings.animationSpeed)
    }, root)
    return () => ctx.revert()
  }, [playKey])

  return (
    <div ref={root} className="pointer-events-none absolute inset-0 z-20">
      <div ref={overlayRef} className="absolute inset-0">
        <div className="intro-veil absolute inset-0 bg-[#030510]">
          <div className="intro-glow absolute inset-0 opacity-0" style={{ background: 'radial-gradient(60% 45% at 50% 50%, rgba(184,137,63,.3), transparent 75%)' }} />
          <div className="intro-dust absolute inset-0 opacity-0"><GoldenParticles count={90} /></div>
        </div>
        <div className="intro-titles stage absolute inset-x-0 top-0 flex flex-col items-center justify-center px-4 text-center">
          <div className="intro-zoom">
            <h1 aria-label={`Happy Birthday ${settings.fatherName}`} className="gold-glow font-serif font-semibold leading-[0.95] text-gold">
              <span aria-hidden="true" className="block text-[clamp(3.4rem,min(13.5vw,20svh),12rem)]">
                <span className="block sm:inline-block"><Letters text="HAPPY" /></span>
                <span className="hidden sm:inline-block">&nbsp;</span>
                <span className="block sm:inline-block"><Letters text="BIRTHDAY" /></span>
              </span>
              <span aria-hidden="true" className="mt-2 block text-[clamp(3.2rem,min(11vw,17svh),9.5rem)] text-ivory">
                <Letters text={settings.fatherName.toUpperCase()} />
                <span className="intro-letter inline-block text-[0.6em]">&nbsp;❤️</span>
              </span>
            </h1>
            <p className="intro-sub mt-6 font-serif text-2xl italic text-ivory/90 opacity-0 sm:text-3xl">Today is all about you.</p>
            {settings.birthdayDate && <p className="intro-sub mt-2 text-sm tracking-[0.4em] text-gold/80 uppercase opacity-0">{settings.birthdayDate}</p>}
          </div>
        </div>
      </div>
      <div ref={hintRef} className="stage-bottom absolute inset-x-0 flex justify-center">
        <div className="intro-hint flex flex-col items-center gap-1 px-16 text-center text-ivory/80 opacity-0">
          <span className="text-xs tracking-[0.28em] uppercase [text-shadow:0_1px_8px_#000]">Scroll to begin the celebration</span>
          <ChevronDown className="animate-bounce text-gold" size={22} />
        </div>
      </div>
    </div>
  )
}
