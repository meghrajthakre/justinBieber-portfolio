import { useEffect, useRef, useState } from 'react'
import SketchHoverDefs from '../../components/common/SketchHoverDefs.tsx'
import Navbar from '../../components/layout/Navbar'
import RevealText from '../../components/animations/RevealText'
import { useHeroReveal } from '../../hooks/useHeroReveal'
// apni files ke naam/path yahan set karo
import cloud from '../../assets/images/hero/Photorealistic Cumulus Cloud Cutout.png'
import artistImage from '../../assets/images/artist/images (2) (2).png'

const TITLE = 'PURPOSE'
const DATE = 'October 30th, 2026'

type PreloaderProps = {
  onEnter: () => void
}

export default function Preloader({ onEnter }: PreloaderProps) {
  const [progress, setProgress] = useState(1)
  const isLoaded = useRef(false)
  const heroRef = useRef<HTMLElement>(null)
  const isReady = progress === 100

  useHeroReveal(heroRef)

  useEffect(() => {
    let cancelled = false
    let onWindowLoad: (() => void) | undefined

    // window load: page ke saare resources
    const pageLoaded = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') return resolve()
      onWindowLoad = () => resolve()
      window.addEventListener('load', onWindowLoad, { once: true })
    })

    // cloud image
    const imageLoaded = new Promise<void>((resolve) => {
      const image = new Image()
      image.onload = () => resolve()
      image.onerror = () => resolve() // image fail ho to bhi atke nahi
      image.src = cloud
    })

    Promise.all([pageLoaded, imageLoaded, document.fonts.ready]).then(() => {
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
    <main ref={heroRef} className="relative isolate min-h-[100svh] overflow-x-clip " aria-label={TITLE}>
      <SketchHoverDefs />
      <Navbar />

      {/* bada title + side me date */}
      <div className="absolute left-1/2 top-[24%] w-[64vw] -translate-x-1/2 max-[700px]:top-[28%] max-[700px]:w-[86vw]">
        <p className="absolute right-full top-0 mr-[0.9vw] whitespace-nowrap font-serif text-[clamp(0.7rem,1vw,1.2rem)] font-bold italic leading-none tracking-[-0.06em] text-[#eeee5e] max-[700px]:bottom-full max-[700px]:left-0 max-[700px]:right-auto max-[700px]:top-auto max-[700px]:mb-3" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          <RevealText text={DATE} italic />
        </p>
        <h1 aria-label={TITLE} className="m-0 leading-none">
          {/* SVG se title har screen par poori width fit hota hai */}
          <span className="block w-full overflow-hidden pb-[0.12em] -mb-[0.12em]">
            <span data-hero-word className="block w-full">
              <svg className="block h-auto w-full overflow-visible" viewBox="0 0 1330 400" aria-hidden="true">
                <text
                  x="0"
                  y="396"
                  textLength="1330"
                  lengthAdjust="spacingAndGlyphs"
                  className="fill-[#eeee5e] font-['ABC_Diatype_Compressed',Impact,sans-serif] font-[900]"
                  fontSize="450"
                >
                  {TITLE}
                </text>
              </svg>
            </span>
          </span>
        </h1>
      </div>

      {/* transparent artist artwork layered underneath the cloud */}
      <img
        data-hero-image
        className="pointer-events-none absolute left-[50%] top-[75%] z-[2] h-auto w-[min(42vw,520px)] max-w-none -translate-x-1/2 max-[700px]:left-1/2 max-[700px]:top-[44%] max-[700px]:w-[82vw]"
        src={artistImage}
        alt=""
        aria-hidden="true"
      />

      {/* cloud title ke upar overlap karega */}
      <img
        data-hero-image
        className="pointer-events-none absolute left-[59%] top-[58%] z-[1] h-auto w-[78vw] max-w-none -translate-x-1/2 max-[700px]:left-1/2 max-[700px]:top-[48%] max-[700px]:w-[130vw] z-10"
        src={cloud}
        alt=""
      />

      <button className="sketch-hover group absolute bottom-[14.5%] left-1/2 z-10 flex -translate-x-1/2 items-center gap-[0.4rem] border-0 bg-transparent p-[0.35rem] font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.35rem,2.1vw,2.5rem)] font-[900] leading-none text-[#d34435] duration-[180ms] focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-current max-[700px]:bottom-[10%] motion-reduce:transition-none enabled:cursor-pointer" type="button" onClick={onEnter} disabled={!isReady}>
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] flex-none origin-right bg-current transition-transform duration-200 ease-[cubic-bezier(0.215,0.61,0.355,1)] group-enabled:group-hover:scale-x-125 group-enabled:group-focus-visible:scale-x-125 motion-reduce:transition-none" aria-hidden="true" />
        <span className="min-w-[28px] text-center tabular-nums">
          <RevealText text={isReady ? 'LISTEN' : `${progress}%`} className="min-w-[28px] text-center tabular-nums" />
        </span>
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] flex-none origin-left bg-current transition-transform duration-200 ease-[cubic-bezier(0.215,0.61,0.355,1)] group-enabled:group-hover:scale-x-125 group-enabled:group-focus-visible:scale-x-125 motion-reduce:transition-none" aria-hidden="true" />
      </button>

    </main>
  )
}
