

import { useState } from 'react'
import Preloader from './components/common/Preloader'
import Hero from './sections/Hero/Hero'

function App() {
  const [hasEntered, setHasEntered] = useState(false)

  function handleEnter() {
    setHasEntered(true)
  }

  return (
    <>
      {!hasEntered ? (
        <Preloader onEnter={handleEnter} />
      ) : (
        <Hero />
      )}
    </>
  )
}

export default App
