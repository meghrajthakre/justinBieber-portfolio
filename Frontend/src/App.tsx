

import { useState } from 'react'
import Preloader from './components/common/Preloader'
import CloudTransition from './components/common/CloudTransition'
import Hero from './sections/Hero/Hero'

function App() {
  const [hasEntered, setHasEntered] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  return (
    <>
      {!hasEntered ? (
        <Preloader onEnter={() => setIsTransitioning(true)} />
      ) : (
        <div className="page">
          <Hero onEnter={() => {}} />
        </div>
      )}
      {isTransitioning && (
        <CloudTransition
          onCovered={() => setHasEntered(true)}
          onDone={() => setIsTransitioning(false)}
        />
      )}
    </>
  )
}

export default App
