import { useEffect, useRef, useState } from 'react'
import JBLogo from './JBLogo'
import SketchHoverDefs from './SketchHoverDefs'
import justinBieber from '../../assets/images/hero/justin-bieber.png'
import heroCloud from '../../assets/images/hero/Photorealistic Cumulus Cloud Cutout.png'
import heroArtist from '../../assets/images/artist/images (2) (2).png'
import musicArtwork from '../../assets/images/artist/jbMusicPic.jpg'

type PreloaderProps = {
  onEnter: () => void
}

export default function Preloader({ onEnter }: PreloaderProps) {
  const [progress, setProgress] = useState(1)
  const isLoaded = useRef(false)
  const isReady = progress === 100

  useEffect(() => {
    let cancelled = false
    let onWindowLoad: (() => void) | undefined

    // window load: page ke saare resources
    const pageLoaded = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') return resolve()
      onWindowLoad = () => resolve()
      window.addEventListener('load', onWindowLoad, { once: true })
    })

    // Load the images used after entering too, so ENTER only appears at 100% when the site is ready.
    const preloadImage = (source: string) => new Promise<void>((resolve) => {
      const image = new Image()
      const finish = () => resolve() // a missing image should not trap the preloader
      image.onload = finish
      image.onerror = finish
      image.src = source
    })
    const imagesLoaded = Promise.all([justinBieber, heroCloud, heroArtist, musicArtwork].map(preloadImage))

    Promise.all([pageLoaded, imagesLoaded, document.fonts.ready]).then(() => {
      if (!cancelled) isLoaded.current = true
    })

    // load hone tak 90% par rukega, uske baad 100% tak jayega
    const timer = window.setInterval(() => {
      setProgress((value) => {
        const limit = isLoaded.current ? 100 : 90
        return Math.min(value + 1, limit)
      })
    }, 20)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      if (onWindowLoad) window.removeEventListener('load', onWindowLoad)
    }
  }, [])

  return (
    <main className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden bg-[#3465A7]" aria-label="Justin Bieber">
      <SketchHoverDefs />
      <JBLogo
        className="absolute left-1/2 top-1/2 z-[-1] h-auto w-[min(78vw,900px)] -translate-x-1/2 -translate-y-1/2 text-white opacity-[0.88] mix-blend-screen max-[700px]:w-[155vw]"
        aria-hidden="true"
        focusable="false"
      />
      <img
        className="absolute bottom-[-2px] left-1/2 w-[min(58vw,1480px)] max-h-[120svh] -translate-x-1/2 object-contain object-bottom max-[700px]:w-[min(110vw,660px)] max-[700px]:max-h-[90svh]"
        src={justinBieber}
        alt="Justin Bieber performing"
      />
      <button className="sketch-hover group absolute bottom-[14.5%] left-1/2 z-10 flex -translate-x-1/2 items-center gap-[0.4rem] border-0 bg-transparent p-[0.35rem] font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.35rem,2.1vw,2rem)] font-[900] leading-none text-[#e8f52e] duration-[180ms] focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-current max-[700px]:bottom-[10%] motion-reduce:transition-none enabled:cursor-pointer" type="button" onClick={onEnter} disabled={!isReady}>
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] bg-current origin-right flex-none transition-transform duration-200 ease-[cubic-bezier(0.215,0.61,0.355,1)] group-enabled:group-hover:scale-x-125 group-enabled:group-focus-visible:scale-x-125 motion-reduce:transition-none" aria-hidden="true" />
        <span className="min-w-[28px] text-center tabular-nums">
          {isReady ? 'ENTER' : `${progress}%`}
        </span>
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] bg-current origin-left flex-none transition-transform duration-200 ease-[cubic-bezier(0.215,0.61,0.355,1)] group-enabled:group-hover:scale-x-125 group-enabled:group-focus-visible:scale-x-125 motion-reduce:transition-none" aria-hidden="true" />
      </button>
    </main>
  )
}
