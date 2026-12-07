import { useRef, useState } from 'react'
import '../../styles/audio-player.css'

const TRACK_SRC = '/src/assets/audio/songs.mp3'
export default function FloatingAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (!audio.paused) {
      audio.pause()
      setIsPlaying(false)
      return
    }

    try {
      await audio.play()
      setIsPlaying(true)
    } catch {
      // Track can be added later at public/audio/song.mp3.
      setIsPlaying(false)
    }
  }

  return (
    <div className="fixed bottom-8 right-8 z-40 max-[700px]:bottom-5 max-[700px]:right-5">
      <audio
        ref={audioRef}
        src={TRACK_SRC}
        preload="none"
        loop
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
        aria-pressed={isPlaying}
        title={isPlaying ? 'Pause music' : 'Play music'}
        className={`audio-player-button sketch-hover ${isPlaying ? 'is-playing' : ''}`}
      >
        <span className="audio-player-bars" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((bar) => (
            <span key={bar} className="audio-player-bar" />
          ))}
        </span>
      </button>
    </div>
  )
}
