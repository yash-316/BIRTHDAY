import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import GoldenParticles from './GoldenParticles'

/** The dark "theatre" before the film. The tap here is what lets browsers play music. */
export default function LoadingScreen({ onBegin }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    const done = () => alive && setReady(true)
    const fonts = document.fonts?.ready ?? Promise.resolve()
    Promise.all([fonts, new Promise((r) => setTimeout(r, 900))]).then(done)
    const fallback = setTimeout(done, 3500)
    return () => { alive = false; clearTimeout(fallback) }
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-8 bg-[#030510] px-6 text-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 1.4, ease: 'easeInOut' }}
    >
      <GoldenParticles count={45} />
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 1.4 }}
        className="font-serif text-xl italic text-ivory/80 sm:text-2xl"
      >
        A little story, made just for you.
      </motion.p>
      <motion.button
        type="button"
        disabled={!ready}
        onClick={() => onBegin(true)}
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0.35 }}
        transition={{ duration: 1 }}
        className="relative rounded-full border border-gold/70 px-6 py-4 font-serif text-base tracking-[0.12em] whitespace-nowrap sm:px-9 sm:text-xl sm:tracking-[0.18em] text-gold uppercase shadow-[0_0_40px_rgba(232,194,122,0.25)] transition-colors hover:bg-gold hover:text-midnight disabled:cursor-wait sm:text-xl"
      >
        {ready ? 'Begin the celebration' : 'Lighting the candles…'}
      </motion.button>
      {ready && (
        <button type="button" onClick={() => onBegin(false)} className="relative text-sm text-ivory/45 underline underline-offset-4 hover:text-ivory/80">
          Continue without music
        </button>
      )}
    </motion.div>
  )
}
