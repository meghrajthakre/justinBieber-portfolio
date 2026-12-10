import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import JBLogo from '../../components/common/JBLogo'
import SwirlLines from './SwirlLines'

gsap.registerPlugin(ScrollTrigger)

const DISPLAY = "font-['ABC_Diatype_Compressed',Impact,sans-serif]"

const NUM_CLASS = `select-none will-change-transform ${DISPLAY} text-[clamp(5rem,18vw,17rem)] font-[900] leading-[0.8] tracking-[-0.03em]`

const TITLE = 'My World'
const YEAR = '2009'

// My World ke 7 gaane, album ke order me
const TRACKS: { title: string; note?: string }[] = [
  { title: 'One Time', note: 'Debut single' },
  { title: 'Favorite Girl' },
  { title: 'Down to Earth' },
  { title: 'Bigger' },
  { title: 'One Less Lonely Girl' },
  { title: 'First Dance', note: 'feat. Usher' },
  { title: 'Love Me' },
]

// album ke baad aane wala text (hl = yellow highlight)
const STORY: { text: string; hl?: boolean }[] = [
  { text: '2010.' },
  { text: 'My World 2.0', hl: true },
  { text: 'turns a YouTube discovery from Stratford into a global pop star. Bright teen pop meets smooth R&B, and' },
  { text: '\u201CBaby\u201D', hl: true },
  { text: 'with Ludacris carries the sound everywhere. At just 16, he lands' },
  { text: 'No. 1', hl: true },
  { text: 'on the Billboard 200.' },
]

// har segment ko words me todo, highlight flag saath rakho
const STORY_WORDS = STORY.flatMap((seg) =>
  seg.text
    .split(' ')
    .filter(Boolean)
    .map((word) => ({ word, hl: !!seg.hl })),
)

// neeche ke teen numbers (count = ginti animation)
const STATS: { prefix?: string; value: string; label: string; count?: { from: number; to: number } }[] = [
  { value: '2010', label: 'My World 2.0', count: { from: 1994, to: 2010 } },
  { value: '16', label: 'Age at No. 1', count: { from: 0, to: 16 } },
  { prefix: '#', value: '1', label: 'Billboard 200' },
]

export default function Origin() {
  const sectionRef = useRef<HTMLElement>(null)
  const storyRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const navbar = document.querySelector<HTMLElement>(
      '[data-scroll-navbar] nav[aria-label="Main navigation"]',
    )
    const navbarTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      endTrigger: storyRef.current ?? section, // story section bhi blue hai
      end: 'bottom top',
      onEnter: () => navbar?.setAttribute('data-scroll-ink', 'light'),
      onEnterBack: () => navbar?.setAttribute('data-scroll-ink', 'light'),
      onLeave: () => navbar?.setAttribute('data-scroll-ink', 'dark'),
      onLeaveBack: () => navbar?.setAttribute('data-scroll-ink', 'dark'),
    })

    const mm = gsap.matchMedia()

    // reduced-motion me poora block skip, live change bhi handle hota hai
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // idle movement (sirf tab chalti hai jab section screen par ho)
      const idle = gsap.to('[data-body]', {
        rotation: 2.5,
        scale: 1.025,
        svgOrigin: '500 350',
        duration: 3.6,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? idle.resume() : idle.pause()),
      })

      // mouse parallax: shape halka sa cursor ke peeche jhukta hai
      const parallax = section.querySelector('[data-parallax]')
      if (parallax && window.matchMedia('(hover: hover)').matches) {
        const moveX = gsap.quickTo(parallax, 'x', { duration: 1.1, ease: 'power3.out' })
        const moveY = gsap.quickTo(parallax, 'y', { duration: 1.1, ease: 'power3.out' })
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse') return
          moveX((e.clientX / window.innerWidth - 0.5) * 36)
          moveY((e.clientY / window.innerHeight - 0.5) * 24)
        }
        section.addEventListener('pointermove', onMove)
        // matchMedia cleanup me listener hat jata hai
        return () => section.removeEventListener('pointermove', onMove)
      }
    }, section)

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // year 1994 se 2009 tak ginti karta hai (shuruaat ke "19 .. 94" se connect)
      const yearEl = section.querySelector<HTMLElement>('[data-year-num]')
      const counter = { v: 1994 }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1, // thoda zyada lag = zyada buttery
          invalidateOnRefresh: true,
          refreshPriority: -1,
        },
      })

      tl
        // 1) shape full screen tak badhti hai (shuru me dheere, phir tez)
        .fromTo(
          '[data-blob]',
          { scale: 1, rotation: 0 },
          { scale: 5, rotation: -20, ease: 'power3.in', duration: 6 },
          0,
        )
        // lines badi hoti hain, ghoomti hain aur fade hoti hain
        .fromTo(
          '[data-swirl]',
          { scale: 1, rotation: 0, svgOrigin: '500 350' },
          { scale: 1.9, rotation: 28, svgOrigin: '500 350', ease: 'power1.out', duration: 5 },
          0,
        )
        .fromTo('[data-swirl]', { opacity: 1 }, { opacity: 0, ease: 'power1.in', duration: 5 }, 0)
        // numbers: bahar jaate hain, halka sa ghoom ke
        .to('[data-num-left]', { xPercent: -70, rotation: -4, autoAlpha: 0, ease: 'power2.in', duration: 4 }, 0)
        .to('[data-num-right]', { xPercent: 70, rotation: 4, autoAlpha: 0, ease: 'power2.in', duration: 4 }, 0)
        .to('[data-logo]', { scale: 1.35, autoAlpha: 0, ease: 'power2.in', duration: 3 }, 0)
        .to('[data-meta]', { autoAlpha: 0, duration: 2 }, 0)
        // bache hue gaps bhar do
        .fromTo('[data-fill]', { opacity: 0 }, { opacity: 1, ease: 'power1.inOut', duration: 1.8 }, 4.4)
        .to(
          document.documentElement,
          {
            '--scrollbar-track-color': 'var(--color-blue-dark-alt)',
            '--scrollbar-thumb-color': 'var(--color-cream)',
            duration: 1.8,
            ease: 'power1.inOut',
          },
          4.4,
        )
        // 2) album: tag (sticker ki tarah chipakta hai) -> naam -> rule -> year -> tracklist
        .fromTo(
          '[data-album-label]',
          { autoAlpha: 0, scale: 0.7, rotation: -9, y: 14 },
          { autoAlpha: 1, scale: 1, rotation: -2, y: 0, ease: 'back.out(1.8)', duration: 1.3 },
          6,
        )
        // title pehle poora hidden rehta hai, bas reveal ke time khulta hai
        .fromTo('[data-title]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 6.2)
        .fromTo(
          '[data-char]',
          { yPercent: 118, rotation: 8 },
          { yPercent: 0, rotation: 0, ease: 'power4.out', duration: 1.6, stagger: 0.07 },
          6.2,
        )
        // "MY" ke baad ki line left se right khinchti hai
        .fromTo(
          '[data-title-rule]',
          { scaleX: 0 },
          { scaleX: 1, ease: 'power3.inOut', duration: 1.2 },
          6.7,
        )
        // year block: yellow wipe + ginti, phir detail slide-in
        .fromTo('[data-album-meta]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 7.5)
        .fromTo(
          '[data-year-block]',
          { clipPath: 'inset(-12px 100% -12px -12px)' },
          { clipPath: 'inset(-12px -12px -12px -12px)', ease: 'power3.inOut', duration: 1.2 },
          7.5,
        )
        .fromTo(
          counter,
          { v: 1994 },
          {
            v: Number(YEAR),
            ease: 'power2.out',
            duration: 1.6,
            onUpdate: () => {
              if (yearEl) yearEl.textContent = String(Math.round(counter.v))
            },
          },
          7.5,
        )
        .fromTo(
          '[data-album-info]',
          { autoAlpha: 0, x: -18 },
          { autoAlpha: 1, x: 0, ease: 'power3.out', duration: 1.2 },
          8,
        )
        // tracklist: header -> lines upar se neeche khinchti hain -> naam mask se uthte hain
        .fromTo(
          '[data-track-head]',
          { autoAlpha: 0 },
          { autoAlpha: 1, ease: 'power2.out', duration: 1 },
          7.8,
        )
        .fromTo(
          '[data-track-line]',
          { scaleX: 0, autoAlpha: 0 },
          // opacity class wali hi rakhi hai (0.35)
          { scaleX: 1, autoAlpha: 0.35, ease: 'power3.inOut', duration: 1.1, stagger: 0.14 },
          8,
        )
        .fromTo(
          '[data-track-text]',
          { yPercent: 110, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, ease: 'power4.out', duration: 1.1, stagger: 0.14 },
          8.15,
        )
        // 3) thoda hold, padhne ke liye
        .to({}, { duration: 2 })

      // revert par year wapas asli text par
      return () => {
        if (yearEl) yearEl.textContent = YEAR
      }
    }, section)

    // story: ab sticky hai, poora scroll ek timeline me (words -> line -> numbers)
    const story = storyRef.current
    if (story) {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const counters = Array.from(story.querySelectorAll<HTMLElement>('[data-count-to]'))

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: story,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
            invalidateOnRefresh: true,
            refreshPriority: -2, // upar wale animation ke baad calculate ho
          },
        })

        tl
          // peeche ka bada "2.0": halka upar ki taraf drift karta hai
          .fromTo(
            '[data-story-bg]',
            { yPercent: 14, autoAlpha: 0 },
            { yPercent: -10, autoAlpha: 1, duration: 9 },
            0,
          )
          .fromTo(
            '[data-story-label]',
            { autoAlpha: 0, y: 16 },
            { autoAlpha: 1, y: 0, ease: 'power3.out', duration: 1 },
            0,
          )
          // words: dim se bright, thoda neeche se upar. Ek ke baad ek, padhne ki speed pe
          .fromTo(
            '[data-word]',
            { opacity: 0.14, yPercent: 40 },
            { opacity: 1, yPercent: 0, ease: 'power2.out', duration: 1.2, stagger: 0.12 },
            0.4,
          )
          // numbers wali line khinchti hai, phir teeno numbers ek-ek karke aate hain
          .fromTo(
            '[data-stat-line]',
            { scaleX: 0 },
            { scaleX: 1, ease: 'power3.inOut', duration: 1.4 },
            5.6,
          )
          .fromTo(
            '[data-stat]',
            { autoAlpha: 0, y: 28 },
            { autoAlpha: 1, y: 0, ease: 'power3.out', duration: 1.1, stagger: 0.25 },
            6,
          )

        // ginti wale numbers
        counters.forEach((el, i) => {
          const from = Number(el.dataset.countFrom)
          const to = Number(el.dataset.countTo)
          const o = { v: from }
          tl.fromTo(
            o,
            { v: from },
            {
              v: to,
              ease: 'power2.out',
              duration: 1.8,
              onUpdate: () => {
                el.textContent = String(Math.round(o.v))
              },
            },
            6.1 + i * 0.25,
          )
        })

        // thoda hold, padhne ke liye
        tl.to({}, { duration: 1.5 })

        // revert par numbers wapas asli value par
        return () => counters.forEach((el) => (el.textContent = String(el.dataset.countTo)))
      }, story)
    }

    // fonts load hone ke baad layout badalta hai, isliye ek baar refresh
    let cancelled = false
    document.fonts?.ready.then(() => {
      if (cancelled) return
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    })

    return () => {
      cancelled = true
      mm.revert()
      navbarTrigger.kill()
      navbar?.removeAttribute('data-scroll-ink')
    }
  }, [])

  return (
    <>
      {/* lambi section = scroll ki jagah, andar wali screen sticky rehti hai */}
      <section
        ref={sectionRef}
        aria-label="Justin Bieber's origins"
        className="relative h-[380svh] bg-[var(--color-cream-alt)] text-[var(--color-ink)] motion-reduce:h-[100svh]"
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
              <g data-parallax>
                <g data-body>
                  <path
                    fill="#234A98"
                    d="M470 25C585 11 675 77 744 171c35 48 69 55 146 82 76 27 94 76 37 108-56 32-132 22-148 72-20 61 24 126-40 174-69 52-145 16-225 27-86 12-132 87-206 39-66-43-64-112-139-152C96 485 19 467 20 390c1-69 75-98 157-119 69-18 67-73 108-126C330 85 383 39 470 25Z"
                  />
                </g>
                <g data-swirl>
                  <SwirlLines />
                </g>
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
              <div data-logo className="flex flex-col items-center will-change-transform">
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

          {/* album: left me bada naam + year, right me tracklist (record sleeve jaisa) */}
          <div className="absolute inset-0 z-[2] flex items-center justify-center px-[4vw] text-[var(--color-cream)] motion-reduce:hidden">
            <div className="grid w-[min(94vw,1200px)] grid-cols-[1.1fr_1fr] items-center gap-[clamp(1.5rem,6vw,6rem)] max-[800px]:grid-cols-1 max-[800px]:gap-5">
              {/* left: tag, naam, year */}
              <div className="text-left">
                {/* tag: red sticker, hard shadow ke saath (rotation GSAP se aati hai) */}
                <p
                  data-album-label
                  className="invisible m-0 inline-block origin-left bg-[var(--color-red)] px-3 py-1.5 font-sans text-[0.68rem] font-bold tracking-[0.22em] text-[var(--color-cream)] shadow-[3px_3px_0_var(--color-blue-dark)]"
                >
                  THE DEBUT THAT STARTED IT ALL
                </p>

                <h2
                  data-title
                  aria-label={TITLE}
                  className={`invisible m-0 mt-4 w-max ${DISPLAY} text-[clamp(3.5rem,min(15vw,27svh),14rem)] font-[900] uppercase leading-[0.86] tracking-[-0.01em] max-[800px]:text-[clamp(3rem,min(17vw,14svh),7rem)]`}
                >
                  {/* "MY" chhota + line, "WORLD" bada aur yellow: lockup jaisa */}
                  {TITLE.split(' ').map((word, w) => (
                    <span
                      key={w}
                      aria-hidden="true"
                      className={
                        w === 0
                          ? 'flex items-center gap-[0.3em] text-[0.52em] text-[var(--color-cream)]'
                          : 'block text-[var(--color-yellow)]'
                      }
                    >
                      {word.split('').map((ch, i) => (
                        <span key={i} className="inline-block overflow-hidden py-[0.04em] align-top">
                          <span data-char className="inline-block will-change-transform">
                            {ch}
                          </span>
                        </span>
                      ))}
                      {w === 0 && (
                        <span
                          data-title-rule
                          className="h-[3px] flex-1 origin-left bg-[var(--color-cream)] opacity-60"
                        />
                      )}
                    </span>
                  ))}
                </h2>

                {/* year (yellow block + red offset) aur uski detail */}
                <div data-album-meta className="invisible mt-[clamp(1rem,3.5svh,2rem)] flex items-stretch gap-5">
                  <span
                    data-year-block
                    className={`${DISPLAY} flex items-center bg-[var(--color-yellow)] px-4 py-2 text-[clamp(2.2rem,min(5.5vw,8.5svh),4.75rem)] font-[900] leading-[0.85] text-[var(--color-blue-dark)] shadow-[4px_4px_0_var(--color-red)]`}
                  >
                    <span data-year-num className="inline-block min-w-[4.1ch] text-center tabular-nums">
                      {YEAR}
                    </span>
                  </span>
                  <span data-album-info className="flex flex-col justify-center border-l-2 border-[var(--color-red)] pl-4">
                    <span
                      className={`${DISPLAY} text-[clamp(1.4rem,min(2.8vw,4.2svh),2.1rem)] font-[900] uppercase leading-none tracking-[0.04em] text-[var(--color-cream)]`}
                    >
                      Debut EP
                    </span>
                    <span className="mt-1.5 font-sans text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[var(--color-yellow)]">
                      Released 17 November
                    </span>
                  </span>
                </div>
              </div>

              {/* right: tracklist */}
              <div>
                <div
                  data-track-head
                  className="invisible mb-[clamp(0.4rem,1.4svh,0.9rem)] flex items-baseline justify-between font-sans text-[0.62rem] font-semibold tracking-[0.24em] opacity-70"
                >
                  <span>TRACKLIST</span>
                  <span>{String(TRACKS.length).padStart(2, '0')} SONGS</span>
                </div>

                {/* hover par baaki rows halki dim ho jaati hain */}
                <ol className="m-0 list-none p-0 [&:hover>li:not(:hover)]:opacity-40">
                  {TRACKS.map((track, i) => (
                    <li key={track.title} className="sketch-hover relative transition-opacity duration-300">
                      <span
                        data-track-line
                        aria-hidden="true"
                        className="invisible absolute inset-x-0 top-0 h-px origin-left bg-[var(--color-cream)] opacity-35"
                      />
                      {i === TRACKS.length - 1 && (
                        <span
                          data-track-line
                          aria-hidden="true"
                          className="invisible absolute inset-x-0 bottom-0 h-px origin-left bg-[var(--color-cream)] opacity-35"
                        />
                      )}
                      <div className="transition-transform duration-300 ease-out hover:translate-x-2">
                        <div className="overflow-hidden">
                          <div
                            data-track-text
                            className="invisible grid grid-cols-[2.1rem_1fr_auto] items-baseline gap-3 py-[clamp(0.3rem,1.2svh,0.75rem)]"
                          >
                            <span className="font-sans text-[0.66rem] font-semibold tabular-nums tracking-[0.16em] text-[var(--color-yellow)]">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={`${DISPLAY} min-w-0 truncate text-[clamp(1.3rem,min(3.2vw,5.4svh),2.7rem)] font-[900] uppercase leading-[1.05] tracking-[0.005em] max-[800px]:text-[clamp(1.15rem,min(5.5vw,4.6svh),1.8rem)]`}
                            >
                              {track.title}
                            </span>
                            <span className="whitespace-nowrap font-sans text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-yellow)]">
                              {track.note}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <p
            data-meta
            className="absolute inset-x-0 bottom-[5%] z-[1] m-0 px-[3vw] text-center font-sans text-[0.7rem] font-semibold tracking-[0.16em] text-[#234A98]"
          >
            FROM A SMALL TOWN TO THE WORLD · ONTARIO, CANADA · 1994
          </p>
        </div>
      </section>

      {/* scroll ke baad: debut album ki kahani (sticky, scroll se words aur numbers khulte hain) */}
      <section
        ref={storyRef}
        aria-label="Debut album story"
        className="relative h-[260svh] bg-[#234A98] text-[var(--color-cream)] motion-reduce:h-[100svh]"
      >
        <div className="sticky top-0 isolate flex h-[100svh] flex-col justify-center overflow-hidden px-[6vw]">
          {/* peeche ka bada "2.0", sirf outline, bahut halka */}
          <span
            data-story-bg
            aria-hidden="true"
            className={`pointer-events-none absolute -right-[3vw] bottom-[-4vw] -z-[1] select-none ${DISPLAY} text-[clamp(14rem,42vw,46rem)] font-[900] leading-[0.8] text-transparent [-webkit-text-stroke:2px_color-mix(in_srgb,var(--color-cream)_14%,transparent)]`}
          >
            2.0
          </span>

          <p
            data-story-label
            className="absolute left-[3vw] top-[5%] m-0 font-sans text-[0.7rem] font-semibold tracking-[0.18em]"
          >
            02 — THE BREAKTHROUGH
          </p>

          <div className="relative mx-auto w-full max-w-[1150px]">
            <p
              className={`m-0 text-left ${DISPLAY} text-[clamp(2rem,4.7vw,4.9rem)] font-[900] uppercase leading-[1.02] tracking-[0.005em]`}
            >
              {STORY_WORDS.map(({ word, hl }, i) => (
                <span key={i}>
                  <span
                    data-word
                    className={`inline-block will-change-transform ${hl ? 'text-[var(--color-yellow)]' : ''}`}
                  >
                    {word}
                  </span>{' '}
                </span>
              ))}
            </p>

            {/* teen numbers, upar hairline */}
            <div className="relative mt-[clamp(1.5rem,6svh,4rem)] grid grid-cols-3 gap-6 pt-[clamp(1rem,3svh,1.75rem)] max-[700px]:gap-3">
              <span
                data-stat-line
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px origin-left bg-[var(--color-cream)] opacity-35"
              />
              {STATS.map((stat) => (
                <div key={stat.label} data-stat>
                  <div
                    className={`${DISPLAY} text-[clamp(2.4rem,6.5vw,5.75rem)] font-[900] leading-[0.85] text-[var(--color-yellow)] tabular-nums`}
                  >
                    {stat.prefix}
                    <span
                      {...(stat.count
                        ? { 'data-count-from': stat.count.from, 'data-count-to': stat.count.to }
                        : {})}
                    >
                      {stat.value}
                    </span>
                  </div>
                  <div className="mt-2 font-sans text-[0.62rem] font-semibold uppercase tracking-[0.22em] opacity-75">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}