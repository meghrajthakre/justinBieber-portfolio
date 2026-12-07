import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const DEFAULT_TEXT =
  'From a kid with a guitar on YouTube to one of the biggest names in pop. A journey of music, growth, and records that brought the world together.'

const DURATION = 1.4 // lamba time = zyada smooth
const EASE = 'expo.out' // shuru mein tez, end mein bahut soft landing
const START = 'top 55%'

type DescriptionRevealProps = {
  isReady: boolean
  text?: string
}

export default function DescriptionReveal({ isReady, text = DEFAULT_TEXT }: DescriptionRevealProps) {
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section || !isReady) return
    if (window.matchMedia('(max-width: 700px)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let ctx: gsap.Context

    ctx = gsap.context(() => {
      const words = section.querySelectorAll<HTMLElement>('[data-desc-word]')
      if (!words.length) return

      // Layout effect mein mask lagao, trigger ko Hero ke pin ke baad measure karo.
      gsap.set(words, { yPercent: 115, opacity: 0 })
      frame = window.requestAnimationFrame(() => {
        if (!section.isConnected) return

        ctx.add(() => {
          // stagger nahi hai: saare words ek saath apni jagah se upar reveal hote hain
          gsap.to(words, {
            yPercent: 0,
            opacity: 1,
            duration: DURATION,
            ease: EASE,
            scrollTrigger: {
              trigger: section,
              start: START,
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          })
        })

        ScrollTrigger.refresh()
      })
    }, section)

    return () => {
      window.cancelAnimationFrame(frame)
      ctx.revert()
    }
  }, [isReady])

  return (
    <section
      ref={sectionRef}
      aria-label="Justin Bieber journey"
      className="relative z-[1] -mt-px flex min-h-[46svh] items-start justify-center bg-[var(--color-cream-alt)] px-[7vw] pb-6 pt-32 text-center text-[var(--color-ink)] max-[700px]:min-h-[28svh] max-[700px]:px-6 max-[700px]:pb-6 max-[700px]:pt-20"
    >
      <p className="m-0 w-full max-w-[1500px] font-sans text-[clamp(1.2rem,2.25vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.045em] max-[700px]:text-[clamp(1.15rem,5vw,1.65rem)] max-[700px]:leading-[1.3]">
        {text.split(' ').map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
              <span data-desc-word className="inline-block will-change-transform">{word}</span>
            </span>{' '}
          </Fragment>
        ))}
      </p>
    </section>
  )
}