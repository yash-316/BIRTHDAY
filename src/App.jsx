import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import LoadingScreen from './components/LoadingScreen'
import FamilyCelebration from './components/FamilyCelebration'
import MemoriesGallery from './components/MemoriesGallery'
import LetterReveal from './components/LetterReveal'
import FinalCelebration from './components/FinalCelebration'
import MusicPlayer from './components/MusicPlayer'
import ScrollProgress from './components/ScrollProgress'
import { audio } from './hooks/useAudio'
import { detectTier, prefersReducedMotion } from './utils/device'
import { jumpToTop, scrollLock, setLenis } from './utils/scroll'

export default function App() {
  const [tier, setTier] = useState(detectTier)
  const [playKey, setPlayKey] = useState(0) // 0 = waiting at the start screen
  const [curtain, setCurtain] = useState(false)
  const timers = useRef([])

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const measure = () => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    }
    measure()
    document.fonts?.ready.then(measure)
    if (prefersReducedMotion()) return
    // touch screens keep their native momentum; wheels and trackpads are smoothed
    const lenis = new Lenis({ lerp: 0.09 })
    setLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      setLenis(null)
    }
  }, [])

  useEffect(() => {
    scrollLock(playKey === 0)
  }, [playKey])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const begin = (withMusic) => {
    if (withMusic) audio.start()
    jumpToTop()
    setPlayKey(1)
  }

  const relive = () => {
    setCurtain(true)
    audio.stop('clap')
    timers.current = [
      setTimeout(() => {
        jumpToTop()
        ScrollTrigger.update()
        document.querySelectorAll('.memory-card').forEach((c) => c.classList.remove('revealed'))
        setPlayKey((k) => k + 1)
      }, 900),
      setTimeout(() => setCurtain(false), 1300),
    ]
  }

  const toLite = useCallback(() => setTier('lite'), [])

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative w-full overflow-x-clip">
        <FamilyCelebration tier={tier} playKey={playKey} onLite={toLite} />
        <MemoriesGallery />
        <LetterReveal />
        <FinalCelebration onRelive={relive} />
      </main>
      <AnimatePresence>{playKey === 0 && <LoadingScreen key="gate" onBegin={begin} />}</AnimatePresence>
      <AnimatePresence>
        {curtain && <motion.div className="fixed inset-0 z-[58] bg-[#030510]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} />}
      </AnimatePresence>
      {playKey > 0 && <MusicPlayer />}
      {playKey > 0 && <ScrollProgress />}
    </MotionConfig>
  )
}
