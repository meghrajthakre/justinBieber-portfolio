import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import JBLogo from '../../components/common/JBLogo'
import SwirlLines from './SwirlLines'

gsap.registerPlugin(ScrollTrigger)

const NUM_CLASS =
  "select-none font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(5rem,18vw,17rem)] font-[900] leading-[0.8] tracking-[-0.03em]"

export default function Origin() {
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // idle movement
      gsap.to('[data-body]', {
        rotation: 2,
        scale: 1.02,
        svgOrigin: '500 350',
        duration: 3.4,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })

      // animation tabhi shuru hogi jab section poori screen pe aa jaye
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          invalidateOnRefresh: true,
          refreshPriority: -1,
        },
      })

      tl
        // 1) shape full screen tak badhti hai
        .fromTo(
          '[data-blob]',
          { scale: 1, rotation: 0 },
          { scale: 5, rotation: -20, ease: 'power2.in', duration: 6 },
          0,
        )
        // lines badi hoti hain
        .fromTo(
          '[data-swirl]',
          { scale: 1, svgOrigin: '500 350' },
          { scale: 1.8, svgOrigin: '500 350', ease: 'power1.out', duration: 5 },
          0,
        )
        // saath me dheere-dheere fade
        .fromTo('[data-swirl]', { opacity: 1 }, { opacity: 0, ease: 'power1.in', duration: 5 }, 0)
        // numbers, labels hat jaate hain
        .to('[data-num-left]', { xPercent: -60, autoAlpha: 0, duration: 4 }, 0)
        .to('[data-num-right]', { xPercent: 60, autoAlpha: 0, duration: 4 }, 0)
        .to('[data-logo], [data-meta]', { autoAlpha: 0, duration: 3 }, 0)
        // bache hue gaps bhar do
        .fromTo('[data-fill]', { opacity: 0 }, { opacity: 1, duration: 1.5 }, 4.5)
        // 2) album ka naam aata hai
        .fromTo(
          '[data-album]',
          { autoAlpha: 0, y: 60 },
          { autoAlpha: 1, y: 0, ease: 'power3.out', duration: 2.5 },
          6,
        )
        // 3) thoda hold, padhne ke liye
        .to({}, { duration: 2 })
    }, section)

    const refresh = () => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    }
    const timer = window.setTimeout(refresh, 300)

    return () => {
      window.clearTimeout(timer)
      ctx.revert()
    }
  }, [])

  return (
    // lambi section = scroll ki jagah, andar wali screen sticky rehti hai
    <section
      ref={sectionRef}
      aria-label="Justin Bieber's origins"
      className="relative h-[300svh] bg-[var(--color-cream-alt)] text-[var(--color-ink)] motion-reduce:h-[100svh]"
    >
      <div className="sticky top-0 isolate h-[100svh] overflow-hidden">
        <p
          data-meta
          className="absolute left-[3vw] top-[5%] z-[1] m-0 font-sans text-[0.7rem] font-semibold tracking-[0.18em] text-[#234A98]"
        >
          01 — WHERE IT ALL BEGAN
        </p>

        {/* shape */}
        <div className="absolute inset-0 flex items-center justify-center pb-[8svh]">
          <svg
            data-blob
            viewBox="0 0 1000 700"
            preserveAspectRatio="xMidYMid meet"
            className="block h-[68svh] w-[90vw] flex-none overflow-visible max-[700px]:w-[110vw]"
            aria-hidden="true"
          >
            <g data-body>
              <path
                fill="#234A98"
                d="M470 25C585 11 675 77 744 171c35 48 69 55 146 82 76 27 94 76 37 108-56 32-132 22-148 72-20 61 24 126-40 174-69 52-145 16-225 27-86 12-132 87-206 39-66-43-64-112-139-152C96 485 19 467 20 390c1-69 75-98 157-119 69-18 67-73 108-126C330 85 383 39 470 25Z"
              />
            </g>
            <g data-swirl>
              <SwirlLines />
            </g>
          </svg>
        </div>

        {/* full screen blue */}
        <div data-fill aria-hidden="true" className="absolute inset-0 bg-[#234A98] opacity-0" />

        {/* 19 [logo] 94 */}
        <div className="absolute inset-0 z-[1] flex items-center justify-center pb-[8svh]">
          <div className="grid w-[min(86vw,1100px)] grid-cols-[1fr_auto_1fr] items-center gap-[clamp(0.5rem,3vw,3rem)] text-[var(--color-cream)] max-[700px]:w-[94vw]">
            <span data-num-left className={`${NUM_CLASS} text-right`}>
              19
            </span>
            <div data-logo className="flex flex-col items-center">
              <JBLogo className="h-[clamp(4rem,10vw,8rem)] w-[clamp(4rem,10vw,8rem)]" aria-hidden="true" />
              <span className="mt-2 whitespace-nowrap font-sans text-[clamp(0.55rem,1vw,0.8rem)] font-semibold tracking-[0.2em]">
                STRATFORD, ON
              </span>
            </div>
            <span data-num-right className={NUM_CLASS}>
              94
            </span>
          </div>
        </div>

        {/* album ka naam */}
        <div
          data-album
          className="absolute inset-0 z-[2] flex flex-col items-center justify-center px-[4vw] text-center text-[var(--color-cream)] motion-reduce:hidden"
        >
          <p className="m-0 font-sans text-[0.75rem] font-semibold tracking-[0.24em]">THE DEBUT THAT STARTED IT ALL</p>
          <h2 className="m-0 mt-4 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(4rem,16vw,15rem)] font-[900] uppercase leading-[0.85]">
            My World
          </h2>
          <p className="m-0 mt-4 font-sans text-[0.85rem] font-semibold tracking-[0.2em]">2009 · ONE TIME</p>
        </div>

        <p
          data-meta
          className="absolute inset-x-0 bottom-[5%] z-[1] m-0 px-[3vw] text-center font-sans text-[0.7rem] font-semibold tracking-[0.16em] text-[#234A98]"
        >
          FROM A SMALL TOWN TO THE WORLD · ONTARIO, CANADA · 1994
        </p>
      </div>
    </section>
  )
}