import { useState } from 'react'
import Preloader from './components/common/Preloader'
import CloudTransition from './components/common/CloudTransition'
import MusicSheet from './components/common/MusicSheet'
import Hero from './sections/Hero/Hero'
import Music from './sections/Music/Music'

function App() {
  const [hasEntered, setHasEntered] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isMusicOpen, setIsMusicOpen] = useState(false)

  return (
    <>
      {!hasEntered ? (
        <Preloader onEnter={() => setIsTransitioning(true)} />
      ) : (
        <div className="page">
          <Hero onEnter={() => setIsMusicOpen(true)} />
        </div>
      )}
      {isTransitioning && (
        <CloudTransition
          onCovered={() => setHasEntered(true)}
          onDone={() => setIsTransitioning(false)}
        />
      )}
      {isMusicOpen && (
        <MusicSheet
          onClosed={() => {
            setIsMusicOpen(false)
          }}
        >
          <Music />
        </MusicSheet>
      )}
    </>
  )
}

export default App
