import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, RotateCcw } from 'lucide-react'
import GoldenParticles from './GoldenParticles'
import FamilyIllustration from './FamilyIllustration'
import { family, familyPortrait } from '../data/family'
import { settings } from '../data/settings'
import { asset } from '../utils/device'

const rise = (delay) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 0.6 },
  transition: { duration: 1.6 / settings.animationSpeed, delay: delay / settings.animationSpeed, ease: 'easeOut' },
})

export default function FinalCelebration({ onRelive }) {
  const [broken, setBroken] = useState(false)
  return (
    <section aria-label="Forever our superhero" className="final relative flex flex-col items-center overflow-hidden px-5 text-center">
      <GoldenParticles count={70} confetti={55} />

      <motion.div {...rise(0)} className="portrait relative w-full max-w-3xl">
        {familyPortrait && !broken ? (
          <img src={asset(familyPortrait)} alt="Our family" loading="lazy" onError={() => setBroken(true)} className="mx-auto max-h-[46svh] rounded border-8 border-ivory object-contain shadow-2xl" />
        ) : (
          <FamilyIllustration className="portrait-art mx-auto" />
        )}
      </motion.div>

      <div className="relative mt-10 space-y-3 font-serif text-[clamp(1.7rem,5vw,3.2rem)] italic text-ivory">
        {['You are our strength.', 'You are our inspiration.', 'You are our home.'].map((line, i) => (
          <motion.p key={line} {...rise(0.3 + i * 1.2)}>{line}</motion.p>
        ))}
      </div>

      <motion.h2 {...rise(0.3)} className="gold-glow relative mt-16 font-serif text-[clamp(2.6rem,9vw,6rem)] font-semibold leading-tight text-gold">
        Happy Birthday, {settings.fatherName} ❤️
      </motion.h2>
      <motion.p {...rise(0.6)} className="relative mt-3 font-hand text-3xl text-ivory/90">With love, from all of us.</motion.p>

      <motion.ul {...rise(0.9)} aria-label="Five hearts for the five of us" className="relative mt-8 flex gap-4 sm:gap-7">
        {family.map((p, i) => (
          <li key={p.id} title={p.label}>
            <Heart className="heart" style={{ animationDelay: `${i * 0.35}s` }} size={p.id === 'father' ? 40 : 30} fill="currentColor" />
          </li>
        ))}
      </motion.ul>

      <button type="button" onClick={onRelive} className="relative mt-12 flex items-center gap-2 rounded-full border border-gold/60 px-7 py-3 font-serif text-lg tracking-widest text-gold uppercase hover:bg-gold hover:text-midnight">
        <RotateCcw size={18} /> Relive the Memories
      </button>

      <footer className="relative mt-14 pb-24 text-sm text-ivory/55">Made with love, especially for {settings.fatherName} — {settings.yourName}</footer>
    </section>
  )
}
