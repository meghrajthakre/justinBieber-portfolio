import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import RollingText from '../../components/animations/RollingText'
import earlyPortrait from '../../assets/images/artist/jb1old.jpg'
import evolutionPortrait from '../../assets/images/artist/babyjb.jpg'
import reinventionPortrait from '../../assets/images/artist/jb2015.jpg'

type Chapter = {
  id: string
  year: string
  title: string
  label: string
  text: string
  image: string
  alt: string
}

const CHAPTERS: Chapter[] = [
  {
    id: 'chapter-1',
    year: '1994',
    title: 'Early Life',
    label: 'CHAPTER 1',
    text: 'Born on March 1, 1994 in London, Ontario, and raised in Stratford, Justin Bieber grew up far from the spotlight. After placing second in a local singing competition at age twelve, his mother began posting his covers on YouTube, and an audience around the world started to listen.',
    image: earlyPortrait,
    alt: 'Young Justin Bieber',
  },
  {
    id: 'chapter-2',
    year: '2009',
    title: 'Rise to Fame',
    label: 'CHAPTER 2',
    text: 'Scooter Braun stumbled onto one of his videos in 2008 and brought him to Atlanta, where Usher helped sign him to Island Def Jam. “One Time” arrived in 2009, and My World 2.0 followed in 2010, with the hit “Baby” turning Bieber into a global pop phenomenon at just sixteen.',
    image: evolutionPortrait,
    alt: 'Justin Bieber performing during the My World era',
  },
  {
    id: 'chapter-3',
    year: '2015',
    title: 'Later Career',
    label: 'CHAPTER 3',
    text: 'Purpose arrived in 2015 with “What Do You Mean?”, “Sorry” and “Love Yourself”, followed by Changes in 2020 and Justice in 2021, which included “Peaches” and “Stay”. He married Hailey Baldwin in 2018, paused his Justice World Tour in 2022 after a Ramsay Hunt syndrome diagnosis, and welcomed his first child in 2024.',
    image: reinventionPortrait,
    alt: 'Justin Bieber performing in a later era',
  },
]

type Active = { index: number; dir: 1 | -1 }

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

// year ke liye alag roller: CSS transition beech mein hi naye number ki taraf mud jata hai,
// isliye fast scroll par animation peeche nahi rehta
function YearRoller({ value }: { value: string }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span className="flex" aria-hidden="true">
        {value.split('').map((char, i) => (
          <span
            key={i}
            className="mr-[-0.065em] block h-[0.85em] overflow-hidden tracking-normal"
          >
            <span
              className="block will-change-transform motion-reduce:!transition-none"
              style={{
                transform: `translate3d(0, ${-Number(char) * 0.85}em, 0)`,
                transition: `transform 1000ms cubic-bezier(0.65, 0, 0.35, 1) ${i * 70}ms`,
              }}
            >
              {DIGITS.map((digit) => (
                <span key={digit} className="block h-[0.85em] text-center leading-[0.85]">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}

export default function Journey() {
  const sectionRef = useRef<HTMLElement>(null)
  const historyTextRef = useRef<HTMLSpanElement>(null)
  const chapterRefs = useRef<HTMLElement[]>([])
  const segmentRefs = useRef<HTMLSpanElement[]>([])
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null)
  const activeIndexRef = useRef(0)
  const [active, setActive] = useState<Active>({ index: 0, dir: 1 })

  // ---------- active chapter + reveal ----------
  // IntersectionObserver use kiya hai (ScrollTrigger nahi): hero ka pin baad mein banta hai aur
  // scroll spacer jodta hai, jisse ScrollTrigger ki positions purani ho jati thi (direct 2015 bug).
  // IntersectionObserver hamesha screen ki asli position dekhta hai, to pin se koi fark nahi padta.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const articles = chapterRefs.current.filter(Boolean)

    const activate = (index: number) => {
      if (Number.isNaN(index) || activeIndexRef.current === index) return
      const dir: 1 | -1 = index > activeIndexRef.current ? 1 : -1
      activeIndexRef.current = index
      setActive({ index, dir })
    }

    const canAnimate =
      window.matchMedia('(min-width: 701px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // 1) ACTIVE CHAPTER: screen ki 58% height wali line jis chapter ko chhoo le, wahi active
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activate(Number((entry.target as HTMLElement).dataset.chapterIndex))
        })
      },
      { rootMargin: '-58% 0px -42% 0px' },
    )
    articles.forEach((el) => activeObserver.observe(el))

    // 2) REVEAL: text (mask se upar) -> line draw -> pic clip-reveal + zoom-settle -> frame
    const timelines = new Map<Element, gsap.core.Timeline>()
    let revealObserver: IntersectionObserver | undefined
    let historyObserver: IntersectionObserver | undefined

    const ctx = gsap.context(() => {
      if (!canAnimate) return

      const historyText = historyTextRef.current
      if (historyText) {
        const historyReveal = gsap.fromTo(
          historyText,
          { yPercent: 110 },
          { yPercent: 0, duration: 1.1, ease: 'power4.out', paused: true, clearProps: 'transform' },
        )
        historyObserver = new IntersectionObserver(
          ([entry]) => {
            if (entry?.isIntersecting) historyReveal.play()
          },
          { threshold: 0.2 },
        )
        historyObserver.observe(historyText)
      }
      articles.forEach((chapter) => {
        const q = (selector: string) => chapter.querySelector(selector)
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })

        tl.fromTo(q('[data-reveal-text]'), { yPercent: 105 }, { yPercent: 0, duration: 1.2 }, 0)
          .fromTo(
            q('[data-reveal-image]'),
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1 },
            0.6,
          )
          .fromTo(q('[data-reveal-img]'), { scale: 1.3 }, { scale: 1, duration: 1.6 }, 0.6)
          .fromTo(
            q('[data-reveal-frame]'),
            { opacity: 0, scale: 1.08 },
            { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out' },
            1.0,
          )
        timelines.set(chapter, tl)
      })

      // chapter ka top screen ke 72% se upar aate hi play; neeche se bahar jaye to reverse
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const tl = timelines.get(entry.target)
            if (!tl) return
            if (entry.isIntersecting) tl.play()
            else if (entry.boundingClientRect.top > 0) tl.reverse()
          })
        },
        { rootMargin: '0px 0px -28% 0px' },
      )
      articles.forEach((el) => revealObserver?.observe(el))
    }, section)

    return () => {
      activeObserver.disconnect()
      revealObserver?.disconnect()
      historyObserver?.disconnect()
      ctx.revert()
    }
  }, [])

  // ---------- active chapter badalne par: baaki chapters dim ----------
  useEffect(() => {
    const canAnimate =
      window.matchMedia('(min-width: 701px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canAnimate) return

    chapterRefs.current.forEach((el, i) => {
      if (!el) return
      gsap.to(el, { opacity: i === active.index ? 1 : 0.18, duration: 0.7, ease: 'power2.out', overwrite: 'auto' })
    })
  }, [active.index])

  // ---------- segmented progress: har chapter ka apna segment, scroll ke saath fill ----------
  // Har scroll frame pe chapter ki asli position padhta hai (58% wali wahi line jo active chapter ke liye hai),
  // aur quickTo se smooth karta hai, isliye fast scroll mein bhi bar peeche nahi rehta.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const setters = CHAPTERS.map((_, i) => {
      const segment = segmentRefs.current[i]
      if (!segment) return null
      return reduce
        ? (value: number) => gsap.set(segment, { scaleX: value })
        : gsap.quickTo(segment, 'scaleX', { duration: 0.6, ease: 'power3.out' })
    })

    let raf = 0
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.58
      chapterRefs.current.forEach((article, i) => {
        const setProgress = setters[i]
        if (!article || !setProgress) return
        const rect = article.getBoundingClientRect()
        setProgress(Math.min(1, Math.max(0, (line - rect.top) / rect.height)))
      })
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
      segmentRefs.current.forEach((segment) => segment && gsap.killTweensOf(segment))
    }
  }, [])

  // ---------- red frame hamesha hilta rahe (hand-drawn "boil" + halka sway) ----------
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // 1) boil: noise ka seed thodi-thodi der mein badalta hai, to line har frame pe thodi alag banti hai
    const seeds = [2, 5, 9, 14, 7]
    let step = 0
    const boil = window.setInterval(() => {
      if (document.hidden) return
      step = (step + 1) % seeds.length
      turbulenceRef.current?.setAttribute('seed', String(seeds[step]))
    }, 140)

    // 2) sway: frame halka sa idhar-udhar ghoomta hai (har chapter ka alag timing)
    const frames = sectionRef.current?.querySelectorAll('[data-reveal-frame]')
    const sway =
      frames && frames.length
        ? gsap.fromTo(
            frames,
            { rotation: -0.5 },
            {
              rotation: 0.5,
              duration: 2.8,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
              stagger: { each: 0.6 },
            },
          )
        : null

    return () => {
      window.clearInterval(boil)
      sway?.kill()
    }
  }, [])

  const activeChapter = CHAPTERS[active.index]

  return (
    <section
      ref={sectionRef}
      aria-label="Justin Bieber history"
      className="bg-[var(--color-cream-alt)] px-[5vw] pb-24 pt-16 text-[var(--color-ink)] max-[700px]:px-5 max-[700px]:pb-14 max-[700px]:pt-12"
    >
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="journey-rough-frame" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence ref={turbulenceRef} type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <h2 className="m-0 overflow-hidden pb-[0.12em] text-center font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(2.5rem,4.5vw,5.5rem)] font-[900] uppercase leading-none text-[var(--color-ink)] max-[700px]:text-[clamp(2.5rem,12vw,4rem)]">
        <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top">
          <span ref={historyTextRef} className="inline-block">The History</span>
        </span>
      </h2>

      <div className="mx-auto mt-[13svh] grid max-w-[1680px] grid-cols-[1fr_0.95fr] items-start gap-[5vw] max-[700px]:mt-12 max-[700px]:grid-cols-1 max-[700px]:gap-8">
        {/* ---------- left (sticky): chapter header + bada year (desktop) ---------- */}
        <aside className="sticky top-[15vh] flex h-[70svh] flex-col justify-between max-[700px]:hidden">
          {/* chapter header: upar CHAPTER 1 / 3 (left) aur title (right), neeche segmented progress + saal */}
          <div className="flex flex-col gap-4 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.1rem,1.7vw,1.9rem)] uppercase leading-none tracking-[-0.01em]">
            <div className="flex items-center justify-between gap-6">
              <span className="flex items-center gap-2 whitespace-nowrap leading-none">
                <span className="font-[400] leading-none text-[var(--color-ink)]/60">CHAPTER</span>
                <RollingText
                  value={String(active.index + 1)}
                  direction={active.dir}
                  lineHeight={1}
                  stagger={0.06}
                  duration={0.8}
                  className="font-[900] text-[var(--color-red-alt)]"
                />
                <span className="font-[400] leading-none text-[var(--color-ink)]/40">/ {CHAPTERS.length}</span>
              </span>

              <span className="flex w-[8em] flex-none items-center justify-start overflow-hidden leading-none">
                <RollingText
                  value={activeChapter.title}
                  mode="word"
                  direction={active.dir}
                  lineHeight={1}
                  stagger={0.1}
                  duration={0.9}
                  className="whitespace-nowrap font-[900] text-[var(--color-blue-dark)]"
                />
              </span>
            </div>

            {/* segmented progress: har chapter ka ek segment (scroll se fill) + neeche uska saal */}
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: `repeat(${CHAPTERS.length}, minmax(0, 1fr))` }}
              aria-hidden="true"
            >
              {CHAPTERS.map((chapter, i) => (
                <div key={chapter.id}>
                  <span className="relative block h-[3px] w-full overflow-hidden bg-[var(--color-ink)]/15">
                    <span
                      ref={(node) => {
                        if (node) segmentRefs.current[i] = node
                      }}
                      className="absolute inset-0 origin-left bg-[var(--color-red-alt)]"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </span>
                  <span
                    className={`mt-2 block text-[0.7em] leading-none tracking-[0.04em] transition-colors duration-500 ${
                      i === active.index ? 'text-[var(--color-blue-dark)]' : 'text-[var(--color-ink)]/35'
                    }`}
                  >
                    {chapter.year}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* year: center me, digit-by-digit smooth roll */}
          <div
            aria-live="polite"
            className="flex w-full select-none items-center justify-center pb-2 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(12rem,23vw,34rem)] font-[900] tracking-[-0.065em] text-[var(--color-blue-dark)]"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            <YearRoller value={activeChapter.year} />
          </div>
        </aside>

        {/* ---------- right: chapters ---------- */}
        <div className="min-w-0">
          {CHAPTERS.map((chapter, index) => (
            <article
              key={chapter.id}
              id={chapter.id}
              data-chapter-index={index}
              aria-label={`${chapter.label}: ${chapter.title}`}
              ref={(node) => {
                if (node) chapterRefs.current[index] = node
              }}
              className={`flex min-h-[82svh] scroll-mt-24 flex-col justify-center py-10 max-[700px]:min-h-0 max-[700px]:py-0 ${index ? 'max-[700px]:mt-20' : ''}`}
            >
              {/* mobile: aside hidden hai, isliye year + label yahin dikhte hain */}
              <div className="mb-6 hidden max-[700px]:block">
                <p className="m-0 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[1.25rem] uppercase tracking-[-0.025em] text-[var(--color-red-alt)]">
                  {chapter.label}
                </p>
                <h3 className="mb-3 mt-1 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(2rem,9vw,3.5rem)] uppercase leading-[0.9] text-[var(--color-ink)]">
                  {chapter.title}
                </h3>
                <span className="block select-none font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(8rem,40vw,14rem)] font-[900] leading-[0.8] tracking-[-0.065em] text-[var(--color-blue-dark)]">
                  {chapter.year}
                </span>
              </div>

              {/* text: mask ke andar se upar reveal */}
              <div className="overflow-hidden pb-[0.15em]">
                <p
                  data-reveal-text
                  className="m-0 max-w-[760px] font-sans text-[clamp(1.25rem,2.1vw,2.5rem)] leading-[1.2] tracking-[-0.045em] max-[700px]:text-[clamp(1.15rem,5vw,1.55rem)] max-[700px]:leading-[1.3]"
                >
                  {chapter.text}
                </p>
              </div>

              {/* vertical line: upar se neeche draw hoti hai */}
              <div
                data-reveal-line
                className="mb-5 mt-6 h-[70px] w-px origin-top bg-[var(--color-ink)] max-[700px]:mt-5"
                aria-hidden="true"
              />

              <div className="relative w-[min(22vw,320px)] max-[700px]:w-[min(72vw,340px)]">
                {/* pic: upar se neeche clip-reveal + zoom-settle */}
                <div data-reveal-image className="overflow-hidden">
                  <img
                    data-reveal-img
                    src={chapter.image}
                    alt={chapter.alt}
                    className="relative block aspect-[4/5] w-full object-cover object-top"
                  />
                </div>
                <span
                  data-reveal-frame
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 border-[4px] border-[var(--color-red-alt)]"
                  style={{ filter: index === active.index ? 'url(#journey-rough-frame)' : undefined }}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}