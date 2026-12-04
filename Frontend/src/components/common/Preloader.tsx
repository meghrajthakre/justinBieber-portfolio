import { useEffect, useRef, useState } from 'react'
import justinBieber from '../../assets/images/hero/justin-bieber.png'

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

    // artist image
    const imageLoaded = new Promise<void>((resolve) => {
      const image = new Image()
      image.onload = () => resolve()
      image.onerror = () => resolve() // image fail ho to bhi atke nahi
      image.src = justinBieber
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
    <main className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden bg-[#3465A7]" aria-label="Justin Bieber">
      {/* sketch hover: tede-medhe kinaare + halka rock */}
      <style>{`
        @keyframes sketch-rock {
          0%, 100% { filter: url(#sketch-1); scale: 1.02; rotate: -0.6deg; }
          33% { filter: url(#sketch-2); scale: 1.02; rotate: 0.4deg; }
          66% { filter: url(#sketch-3); scale: 1.02; rotate: -0.1deg; }
        }
      `}</style>
      <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
        {[1, 2, 3].map((seed) => (
          <filter key={seed} id={`sketch-${seed}`} x="-10%" y="-30%" width="120%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={seed} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </svg>
      <svg
        className="absolute left-1/2 top-1/2 z-[-1] h-auto w-[min(78vw,900px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.88] mix-blend-screen max-[700px]:w-[155vw]"
        viewBox="-100 0 1200 800"
        aria-hidden="true"
        focusable="false"
      >
        <g transform="translate(500 400) skewX(-24) translate(-500 -400)" fill="#fff">
          <path d="M240 40H470V520L390 600H140V430H260V485H330V150H240Z" />
          <path
            fillRule="evenodd"
            d="M510 40H800L880 120V260L820 320L880 380V520L800 600H510ZM630 150V265H740L760 245V170L740 150ZM630 375V490H740L760 470V395L740 375Z"
          />
          <path d="M100 640H960L400 790L510 685H100Z" />
        </g>
      </svg>
      <img
        className="absolute bottom-[-2px] left-1/2 w-[min(58vw,1480px)] max-h-[120svh] -translate-x-1/2 object-contain object-bottom max-[700px]:w-[min(110vw,660px)] max-[700px]:max-h-[90svh]"
        src={justinBieber}
        alt="Justin Bieber performing"
      />
      <button className="group absolute bottom-[14.5%] left-1/2 z-10 flex -translate-x-1/2 items-center gap-[0.4rem] border-0 bg-transparent p-[0.35rem] font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.35rem,2.1vw,2rem)] font-[900] leading-none text-[#e8f52e] duration-[180ms] focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-current max-[700px]:bottom-[10%] motion-reduce:transition-none enabled:cursor-pointer motion-safe:enabled:hover:animate-[sketch-rock_.375s_steps(1,end)_infinite] motion-safe:enabled:focus-visible:animate-[sketch-rock_.375s_steps(1,end)_infinite]" type="button" onClick={onEnter} disabled={!isReady}>
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] bg-current origin-right flex-none transition-transform duration-200 ease-[cubic-bezier(0.215,0.61,0.355,1)] group-enabled:group-hover:scale-x-125 group-enabled:group-focus-visible:scale-x-125 motion-reduce:transition-none" aria-hidden="true" />
        <span className="min-w-[28px] text-center tabular-nums">
          {isReady ? 'ENTER' : `${progress}%`}
        </span>
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] bg-current origin-left flex-none transition-transform duration-200 ease-[cubic-bezier(0.215,0.61,0.355,1)] group-enabled:group-hover:scale-x-125 group-enabled:group-focus-visible:scale-x-125 motion-reduce:transition-none" aria-hidden="true" />
      </button>
    </main>
  )
}