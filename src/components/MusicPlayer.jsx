import { Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { audio, useAudio } from '../hooks/useAudio'

function Btn({ label, onClick, children, pressed }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className="grid h-11 w-11 place-items-center rounded-full text-gold transition-colors hover:bg-gold/15"
    >
      {children}
    </button>
  )
}

export default function MusicPlayer() {
  const { playing, muted, effectsOn } = useAudio()
  return (
    <div className="music-player fixed right-3 z-50 flex items-center rounded-full border border-gold/30 bg-midnight/70 p-0.5 backdrop-blur-md">
      <Btn label={playing ? 'Pause music' : 'Play music'} onClick={audio.toggle}>
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </Btn>
      <Btn label={muted ? 'Unmute' : 'Mute'} onClick={audio.toggleMute} pressed={muted}>
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </Btn>
      <Btn label={effectsOn ? 'Turn sound effects off' : 'Turn sound effects on'} onClick={audio.toggleEffects} pressed={effectsOn}>
        <Sparkles size={18} className={effectsOn ? '' : 'opacity-35'} />
      </Btn>
    </div>
  )
}
