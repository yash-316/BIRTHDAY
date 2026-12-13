import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { memories } from '../data/memories'
import { asset } from '../utils/device'
import { scrollLock } from '../utils/scroll'

export default function PhotoLightbox({ index, onChange, onClose }) {
  const open = index !== null
  const dialog = useRef(null)
  const touch = useRef(0)
  const go = (d) => onChange((index + d + memories.length) % memories.length)
  const goRef = useRef(go)
  goRef.current = go

  useEffect(() => {
    if (!open) return
    scrollLock(true) // pauses the gallery
    dialog.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') goRef.current(1)
      else if (e.key === 'ArrowLeft') goRef.current(-1)
      else if (e.key === 'Tab') {
        const items = [...dialog.current.querySelectorAll('button')]
        const i = items.indexOf(document.activeElement)
        items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus()
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      scrollLock(false)
    }
  }, [open, onClose])

  const memory = open ? memories[index] : null
  const btn = 'grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/40 bg-midnight/70 text-gold hover:bg-gold hover:text-midnight'

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialog}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          data-lenis-prevent
          className="fixed inset-0 z-[55] flex touch-none flex-col items-center justify-center bg-[#02030a]/85 p-4 outline-none backdrop-blur-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touch.current
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
          }}
        >
          <button type="button" onClick={onClose} aria-label="Close" className={`${btn} absolute top-4 right-4`}>
            <X />
          </button>
          <AnimatePresence mode="wait">
            <motion.img
              key={index}
              src={asset(memory.src)}
              alt={memory.caption || `Family photo ${index + 1}`}
              className="max-h-[68svh] max-w-[94vw] rounded-sm border-[6px] border-ivory object-contain shadow-2xl sm:max-w-[80vw]"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3 }}
            />
          </AnimatePresence>
          {memory.caption && <p className="mt-4 text-center font-hand text-3xl text-ivory">{memory.caption}</p>}
          <div className="mt-4 flex items-center gap-6">
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={btn}><ChevronLeft /></button>
            <span className="min-w-14 text-center text-sm text-ivory/60">{index + 1} / {memories.length}</span>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={btn}><ChevronRight /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
