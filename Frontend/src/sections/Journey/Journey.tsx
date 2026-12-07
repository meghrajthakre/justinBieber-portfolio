import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import RollingText from '../../components/animations/RollingText'
import earlyPortrait from '../../assets/images/artist/images (3).jfif'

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
    title: 'The Beginning',
    label: '01. The Beginning',
    text: 'Born on March 1, 1994 in London, Ontario, and raised in Stratford, Justin Bieber grew up far from the spotlight. After placing second in a local singing competition at age twelve, his mother began posting his covers on YouTube, and an audience around the world started to listen.',
    image: earlyPortrait,
    alt: 'Young Justin Bieber',
  },
  {
    id: 'chapter-2',
    year: '2009',
    title: 'The Evolution',
    label: '02. The Evolution',
    text: 'Scooter Braun stumbled onto one of his videos in 2008 and brought him to Atlanta, where Usher helped sign him to Island Def Jam. “One Time” arrived in 2009, and My World 2.0 followed in 2010, with the hit “Baby” turning Bieber into a global pop phenomenon at just sixteen.',
    image: earlyPortrait,
    alt: 'Justin Bieber during the My World era',
  },
  {
    id: 'chapter-3',
    year: '2015',
    title: 'The Reinvention',
    label: '03. The Reinvention',
    text: 'With Purpose in 2015, Bieber reinvented his sound through “What Do You Mean?”, “Sorry” and “Love Yourself”. He kept evolving with Changes and Justice, and songs like “Peaches” and “Stay” proved he could still top the charts years into his career.',
    image: earlyPortrait,
    alt: 'Justin Bieber in the Purpose era',
  },
]

const pad2 = (n: number) => String(n).padStart(2, '0')

type Active = { index: number; dir: 1 | -1 }

export default function Journey() {
  const sectionRef = useRef<HTMLElement>(null)
  const chapterRefs = useRef<HTMLElement[]>([])
  const progressRef = useRef<HTMLSpanElement>(null)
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

    const ctx = gsap.context(() => {
      if (!canAnimate) return

      articles.forEach((chapter) => {
        const q = (selector: string) => chapter.querySelector(selector)
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })

        tl.fromTo(q('[data-reveal-text]'), { yPercent: 105 }, { yPercent: 0, duration: 1.2 }, 0)
          .fromTo(
            q('[data-reveal-line]'),
            { scaleY: 0 },
            { scaleY: 1, duration: 0.9, ease: 'power3.inOut' },
            0.3,
          )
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
      ctx.revert()
    }
  }, [])

  // ---------- active chapter badalne par: baaki chapters dim + progress line fill ----------
  useEffect(() => {
    const canAnimate =
      window.matchMedia('(min-width: 701px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canAnimate) return

    chapterRefs.current.forEach((el, i) => {
      if (!el) return
      gsap.to(el, { opacity: i === active.index ? 1 : 0.18, duration: 0.7, ease: 'power2.out', overwrite: 'auto' })
    })

    if (progressRef.current) {
      gsap.to(progressRef.current, {
        scaleX: (active.index + 1) / CHAPTERS.length,
        duration: 0.9,
        ease: 'power3.inOut',
        overwrite: 'auto',
      })
    }
  }, [active.index])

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

      <h2 className="m-0 text-center font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(2.5rem,4.5vw,5.5rem)] font-[900] uppercase leading-none text-[var(--color-ink)] max-[700px]:text-[clamp(2.5rem,12vw,4rem)]">
        The History
      </h2>

      <div className="mx-auto mt-[13svh] grid max-w-[1680px] grid-cols-[1fr_0.95fr] items-start gap-[5vw] max-[700px]:mt-12 max-[700px]:grid-cols-1 max-[700px]:gap-8">
        {/* ---------- left (sticky): chapter header + bada year (desktop) ---------- */}
        <aside className="sticky top-[15vh] flex h-[70svh] flex-col justify-between max-[700px]:hidden">
          {/* chapter header: 01 / 03 —— progress line —— THE BEGINNING */}
          <div className="flex items-center gap-5 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.1rem,1.7vw,1.9rem)] uppercase tracking-[-0.01em]">
            <span className="flex items-baseline gap-2 whitespace-nowrap">
              <RollingText
                value={pad2(active.index + 1)}
                direction={active.dir}
                lineHeight={1}
                stagger={0.06}
                duration={0.8}
                className="font-[900] text-[var(--color-red-alt)]"
              />
              <span className="font-[400] text-[var(--color-ink)]/40">/ {pad2(CHAPTERS.length)}</span>
            </span>

            <span className="relative h-[2px] min-w-[4vw] flex-1 bg-[var(--color-ink)]/15" aria-hidden="true">
              <span
                ref={progressRef}
                className="absolute inset-0 origin-left bg-[var(--color-red-alt)]"
                style={{ transform: `scaleX(${1 / CHAPTERS.length})` }}
              />
            </span>

            <RollingText
              value={activeChapter.title}
              mode="word"
              direction={active.dir}
              lineHeight={1}
              stagger={0.1}
              duration={0.9}
              className="whitespace-nowrap font-[900] text-[var(--color-blue-dark)]"
            />
          </div>

          {/* bada year: sirf badle hue digits ek-ek karke roll hote hain */}
          <div className="w-full pb-2">
            <RollingText
              value={activeChapter.year}
              direction={active.dir}
              lineHeight={0.72}
              stagger={0.08}
              duration={1}
              className="block select-none font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(12rem,23vw,34rem)] font-[900] tracking-[-0.065em] text-[var(--color-blue-dark)]"
            />
          </div>
        </aside>

        {/* ---------- right: chapters ---------- */}
        <div className="min-w-0">
          {CHAPTERS.map((chapter, index) => (
            <article
              key={chapter.id}
              id={chapter.id}
              data-chapter-index={index}
              aria-label={chapter.label}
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
                  style={{ filter: 'url(#journey-rough-frame)' }}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}