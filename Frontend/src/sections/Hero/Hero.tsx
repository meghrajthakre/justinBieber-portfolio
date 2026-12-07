import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SketchHoverDefs from '../../components/common/SketchHoverDefs.tsx'
import CloudBlobWipe from '../../components/animations/CloudBlobWipe.tsx'
import Navbar from '../../components/layout/Navbar'
import RevealText from '../../components/animations/RevealText'
import { useHeroReveal } from '../../hooks/useHeroReveal'
// apni files ke naam/path yahan set karo
import cloud from '../../assets/images/hero/Photorealistic Cumulus Cloud Cutout.png'
import artistImage from '../../assets/images/artist/images (2) (2).png'
// NAYA: JUSTIN BIEBER aane ke baad ye pic aayegi (apni portrait ka path daalo)
import portraitImage from '../../assets/images/artist/images (3).jfif'

gsap.registerPlugin(ScrollTrigger)

const TITLE = 'PURPOSE'
const DATE = 'March 9, 2026'

// ---------- scroll animation settings (yahan se tweak karo) ----------
const SKY = 'var(--color-sky)'
const CREAM = 'var(--color-cream-alt)'
const RED = 'var(--color-red-alt)'
const TITLE_STOP_Y = 35 // PURPOSE ke letters ka top itne px (navbar ke andar) pe pahunche to shrink shuru
const GLYPH_TOP = 0.2 // SVG box ke andar letters ka top kitna neeche hai (0.2 = 20%)
const FRAME_PAD = 10 // cream gap between red border and portrait
const FRAME_BORDER = 2 // red frame stroke
const SCRUB = 0.5 // scroll ke saath animation ka smoothing (0 = bilkul tight, bada = zyada smooth)

const LEFT_WORD = 'JUSTIN'
const RIGHT_WORD = 'BIEBER'

// placeholder list, apne hisaab se badal lo
const ITEMS = [
  { number: '01 —', title: 'THE BEGINNING', href: '#chapter-1' },
  { number: '02 —', title: 'THE EVOLUTION', href: '#chapter-2' },
  { number: '03 —', title: 'THE REINVENTION', href: '#chapter-3' },
]

// Scrollbar ki asli width naapta hai (overlay scrollbar wale devices pe 0 aata hai).
// Pin ke baad scrollbar aa jata hai, isliye build() ke waqt width galat aati thi.
const getScrollbarWidth = () => {
  const el = document.createElement('div')
  el.style.cssText = 'position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll'
  document.body.appendChild(el)
  const width = el.offsetWidth - el.clientWidth
  document.body.removeChild(el)
  return width
}

type HeroProps = {
  onEnter: () => void
}

export default function Preloader({ onEnter }: HeroProps) {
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

  // ================= SCROLL SEQUENCE =================
  // timeline ki 1 unit = 1px scroll, isliye phase 1 bilkul normal scroll jaisa lagta hai
  useLayoutEffect(() => {
    const hero = heroRef.current
    if (!hero || !isReady) return

    const build = () => {
      // scrollbar ke saath wali width (pin ke baad bhi same rehti hai)
      const vw = window.innerWidth - getScrollbarWidth()
      const vh = hero.clientHeight
      const mobile = vw <= 700
      if (mobile) return
      const navbar = hero.querySelector<HTMLElement>('[data-scroll-navbar] nav[aria-label="Main navigation"]')
      const creamBackground = getComputedStyle(hero).backgroundColor

      // final box ka size
      const W = mobile ? vw * 0.62 : Math.min(vw * 0.3, 440)
      const H = mobile ? vh * 0.42 : vh * 0.6
      const insetY = (vh - H) / 2 + FRAME_PAD
      const insetX = (vw - W) / 2 + FRAME_PAD

      // PURPOSE ke letters ka asli top/bottom (title ka div + SVG ke andar ka gap)
      const titleTop = vh * (mobile ? 0.28 : 0.24)
      const titleWidth = vw * (mobile ? 0.86 : 0.64)
      const titleHeight = (titleWidth * 400) / 1330
      const glyphTop = titleTop + titleHeight * GLYPH_TOP
      const glyphBottom = titleTop + titleHeight * 0.99

      const D1 = Math.max(glyphBottom - TITLE_STOP_Y, 0) // normal scroll, jab tak PURPOSE ka bottom navbar tak na aaye
      const P = Math.max(vh * 1.1, 800) // phase 2: shrink distance

      // ---------- CLOUD-BLOB WIPE setup (box ke andar, final rect pe) ----------
      const w = W - FRAME_PAD * 2
      const h = H - FRAME_PAD * 2
      const NS = 'http://www.w3.org/2000/svg'
      const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)
      const smooth = (t: number) => t * t * (3 - 2 * t) // smoothstep: shuru/end dono soft

      const wipe = hero.querySelector<SVGSVGElement>('[data-scroll-wipe]')!
      const creamG = wipe.querySelector('[data-cream-circles]')!
      const revealG = wipe.querySelector('[data-reveal-circles]')!
      gsap.set(wipe, { left: insetX, top: insetY, width: w, height: h })
      wipe.setAttribute('viewBox', `0 0 ${w} ${h}`)

      // filter / mask / image ko box ke size pe set karo
      const rect = { x: 0, y: 0, width: w, height: h }
      const setBox = (el: Element | null, attrs: Record<string, number>) =>
        el && Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)))
      setBox(wipe.querySelector('[data-goo-filter]'), rect)
      setBox(wipe.querySelector('[data-reveal-mask]'), rect)
      setBox(wipe.querySelector('[data-mask-bg]'), rect)
      setBox(wipe.querySelector('[data-reveal-fill]'), rect)
      setBox(wipe.querySelector('[data-wipe-image]'), rect)

      // blobs: bade circles ka grid + har ke aage chhote "satellite" circles (cumulus bumps).
      // neeche wale pehle grow hote hain -> neeche se upar wave.
      creamG.replaceChildren()
      revealG.replaceChildren()
      const cell = Math.max(Math.min(w, h) / 6, 40)
      wipe.querySelector('[data-goo-blur]')?.setAttribute('stdDeviation', String(cell * 0.1))
      const cols = Math.ceil(w / cell) + 2
      const rows = Math.ceil(h / cell) + 2

      type Blob = {
        delay: number // kab shuru (0..1 wave progress)
        dur: number // kitne wave-progress mein poora bada ho
        rMax: number
        cream: SVGCircleElement
        reveal: SVGCircleElement
        lastCream: number
        lastReveal: number
      }
      const blobs: Blob[] = []
      const addBlob = (cx: number, cy: number, rMax: number, delay: number, dur: number) => {
        const make = (parent: Element) => {
          const c = document.createElementNS(NS, 'circle')
          c.setAttribute('cx', cx.toFixed(1))
          c.setAttribute('cy', cy.toFixed(1))
          c.setAttribute('r', '0')
          parent.appendChild(c)
          return c
        }
        blobs.push({
          delay,
          dur,
          rMax,
          cream: make(creamG),
          reveal: make(revealG),
          lastCream: 0,
          lastReveal: 0,
        })
      }

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cx = (col - 0.5) * cell + (Math.random() - 0.5) * cell * 0.5
          const cy = (row - 0.5) * cell + (Math.random() - 0.5) * cell * 0.5
          const yn = clamp(cy / h, 0, 1)
          const delay = (1 - yn) * 0.6 + Math.random() * 0.1

          // bada blob (body)
          addBlob(cx, cy, cell * (0.9 + Math.random() * 0.3), delay, 0.3)

          // chhote satellite blobs: wave front se thoda pehle upar pop hote hain
          for (let s = 0; s < 2; s++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1 // zyadatar upar ki taraf
            const dist = cell * (0.55 + Math.random() * 0.45)
            addBlob(
              cx + Math.cos(angle) * dist,
              cy + Math.sin(angle) * dist,
              cell * (0.22 + Math.random() * 0.2),
              delay - Math.random() * 0.08,
              0.2,
            )
          }
        }
      }

      // wave.cream: beige blobs visual ko kha jate hain | wave.reveal: portrait blobs se aati hai
      const wave = { cream: 0, reveal: 0 }
      const paintWipe = () => {
        for (const b of blobs) {
          const rc = b.rMax * smooth(clamp((wave.cream - b.delay) / b.dur, 0, 1))
          if (rc !== b.lastCream) {
            b.cream.setAttribute('r', rc.toFixed(2))
            b.lastCream = rc
          }
          const rr = b.rMax * smooth(clamp((wave.reveal - b.delay) / b.dur, 0, 1))
          if (rr !== b.lastReveal) {
            b.reveal.setAttribute('r', rr.toFixed(2))
            b.lastReveal = rr
          }
        }
      }

      const tl = gsap.timeline({ defaults: { ease: 'none' } })

      // PHASE 1: PURPOSE navbar ke andar tak normal scroll ki tarah jata hai
      tl.to('[data-scroll-content]', { y: -D1, duration: D1 }, 0)

      // PHASE 2 (shrink): jaise hi trigger hit ho, sab ek saath shuru
      // a) preloader panel shrink -> beige bahar se andar aata hai
      tl.fromTo(
        '[data-scroll-panel]',
        { clipPath: 'inset(0px 0px 0px 0px)' },
        { clipPath: `inset(${insetY}px ${insetX}px ${insetY}px ${insetX}px)`, duration: P },
        D1,
      )
      tl.to(document.documentElement, { '--scrollbar-track-color': creamBackground, duration: P }, D1)
      // b) panel ke andar ka content bhi chhota hota hai
      tl.to('[data-scroll-inner]', { scale: mobile ? 0.45 : 0.5, duration: P }, D1)

      // c) red line shuru se hi dikhti hai aur panel ke saath shrink hoti hai
      tl.fromTo(
        '[data-scroll-frame]',
        { left: 0, top: 0, width: vw, height: vh },
        {
          left: insetX - FRAME_PAD,
          top: insetY - FRAME_PAD,
          width: W,
          height: H,
          duration: P,
        },
        D1,
      )
      tl.fromTo('[data-scroll-frame]', { opacity: 0 }, { opacity: 1, duration: P * 0.04 }, D1)

      // e) JUSTIN left se, BIEBER right se, shrink ke dauran aate hain
      tl.fromTo('[data-word-left]', { xPercent: -160 }, { xPercent: 0, duration: P * 0.7 }, D1 + P * 0.3)
      tl.fromTo('[data-word-right]', { xPercent: 160 }, { xPercent: 0, duration: P * 0.7 }, D1 + P * 0.3)

      // PHASE 3: shrink + words poore hone ke BAAD cloud-blob wipe se pic change
      const swapStart = D1 + P * 1.02
      const wipeDur = P * 0.45
      // 1) beige blobs neeche se upar visual ko kha jate hain
      tl.to(wave, { cream: 1, duration: wipeDur, onUpdate: paintWipe }, swapStart)
      // 2) thodi der baad portrait bhi blobs ke bumpy edge ke saath neeche se upar aati hai
      tl.to(wave, { reveal: 1, duration: wipeDur, onUpdate: paintWipe }, swapStart + P * 0.15)
      // 3) end mein chhote gaps band karne ke liye pic ko poora bhar do
      const wipeEnd = swapStart + P * 0.15 + wipeDur
      tl.to('[data-reveal-fill]', { opacity: 1, duration: P * 0.05 }, wipeEnd - P * 0.05)
      const swapEnd = wipeEnd

      // PHASE 4: chapters ek-ek word stagger ke saath aate hain + thoda hold
      tl.set('[data-scroll-list]', { opacity: 1 }, swapEnd)
      tl.fromTo(
        '[data-list-word]',
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: P * 0.05, stagger: P * 0.012 },
        swapEnd,
      )
      tl.to({}, { duration: P * 0.15 }, swapEnd + P * 0.15) // end pe thoda ruk kar pin khulega

      ScrollTrigger.create({
        animation: tl,
        trigger: hero,
        start: 'top top',
        end: () => `+=${tl.duration()}`,
        scrub: SCRUB,
        pin: true,
        anticipatePin: 1,
        onUpdate: (trigger) => {
          if (!navbar) return
          navbar.dataset.scrollInk = trigger.progress >= D1 / Math.max(tl.duration(), 1) ? 'dark' : 'light'
        },
      })
    }

    let ctx = gsap.context(build, hero)

    // width badalne par dobara build (rotate / resize)
    let lastWidth = window.innerWidth
    let timer = 0
    const onResize = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (window.innerWidth === lastWidth) return
        lastWidth = window.innerWidth
        ctx.revert()
        hero.querySelector('[data-scroll-navbar] nav')?.removeAttribute('data-scroll-ink')
        ctx = gsap.context(build, hero)
        ScrollTrigger.refresh()
      }, 200)
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', onResize)
      ctx.revert()
      hero.querySelector('[data-scroll-navbar] nav')?.removeAttribute('data-scroll-ink')
    }
  }, [isReady])

  return (
    <main
      ref={heroRef}
      id="home"
      className="relative isolate h-[100svh] overflow-hidden max-[700px]:h-auto max-[700px]:min-h-[100svh] max-[700px]:overflow-visible"
      style={{ backgroundColor: CREAM }}
      aria-label={TITLE}
    >
      <SketchHoverDefs />
      <Navbar />

      <section className="relative hidden min-h-[calc(100svh-56px)] flex-col items-center overflow-hidden bg-[var(--color-sky)] px-5 pb-10 pt-8 text-center text-[var(--color-cream)] max-[700px]:flex">
        <p className="relative z-[3] m-0 font-serif text-sm font-bold italic text-[var(--color-yellow-alt)]">{DATE}</p>
        <h1 className="relative z-[3] m-0 mt-3 w-full">
          <svg className="block h-auto w-full" viewBox="0 0 1330 400" aria-label={TITLE} role="img">
            <text x="0" y="396" textLength="1330" lengthAdjust="spacingAndGlyphs" className="fill-[var(--color-yellow-alt)] font-['ABC_Diatype_Compressed',Impact,sans-serif]" fontSize="450">{TITLE}</text>
          </svg>
        </h1>
        <img src={artistImage} alt="Justin Bieber" className="pointer-events-none absolute bottom-0 left-1/2 z-[2] max-h-[58svh] w-[94vw] max-w-[520px] -translate-x-1/2 object-contain object-bottom" />
        <img src={cloud} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-[-4%] left-1/2 z-[1] h-[48%] w-[145vw] max-w-none -translate-x-1/2 object-contain object-bottom opacity-90" />
        <button type="button" onClick={onEnter} disabled={!isReady} className="sketch-hover absolute bottom-[9%] left-1/2 z-[4] flex -translate-x-1/2 items-center gap-2 border-0 bg-transparent px-3 py-2 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-2xl font-[900] text-[var(--color-red-alt)] disabled:opacity-60">
          <span className="h-[3px] w-8 bg-current" aria-hidden="true" />
          {isReady ? 'LISTEN' : `${progress}%`}
          <span className="h-[3px] w-8 bg-current" aria-hidden="true" />
        </button>
      </section>

      <section className="relative hidden flex-col items-center bg-[var(--color-cream-alt)] px-5 pb-12 pt-10 text-[var(--color-ink)] max-[700px]:flex">
        <h2 className="m-0 text-center font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(3.8rem,15vw,6rem)] font-[900] leading-[0.82] tracking-[-0.05em] text-[var(--color-red-alt)]">JUSTIN<br />BIEBER</h2>
        <div className="mt-5 w-[min(72vw,340px)] border-2 border-[var(--color-red-alt)] p-1.5">
          <img src={portraitImage} alt="Justin Bieber portrait" className="block aspect-[3/4] w-full bg-black object-cover object-top" />
        </div>
        <ul className="mt-7 flex w-full max-w-[420px] list-none flex-col gap-3 p-0 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.45rem,6vw,2.2rem)] font-[900] leading-none">
          {ITEMS.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="inline-flex items-baseline gap-2 text-inherit no-underline hover:text-[var(--color-red)]">
                <span className="text-[0.48em]">{item.number}</span>{item.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="max-[700px]:hidden">

      {/* ---------- LAYER B (neeche, beige page): JUSTIN BIEBER + list ---------- */}
      {/* bahar wala span position deta hai, andar wala span GSAP se slide hota hai */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[3vw] right-[calc(50%+min(15vw,220px)+1vw)] top-1/2 z-[1] flex -translate-y-1/2 justify-end text-right max-[700px]:hidden"
      >
        <span
          data-word-left
          className="block select-none whitespace-nowrap font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(5rem,22vw,27rem)] font-[900] leading-[0.8] tracking-[-0.055em]"
          style={{ color: RED }}
        >
          {LEFT_WORD}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[calc(50%+min(15vw,220px)+1vw)] right-[3vw] top-1/2 z-[1] -translate-y-1/2 text-left max-[700px]:hidden"
      >
        <span
          data-word-right
          className="block select-none whitespace-nowrap font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(5rem,22vw,27rem)] font-[900] leading-[0.8] tracking-[-0.055em]"
          style={{ color: RED }}
        >
          {RIGHT_WORD}
        </span>
      </span>

      <ul
        data-scroll-list
        className="absolute bottom-[3svh] left-1/2 z-[3] m-0 -translate-x-1/2 list-none p-0 text-center font-['ABC_Diatype_Compressed',Impact,sans-serif] leading-[0.9] text-[var(--color-ink)] opacity-0 max-[700px]:bottom-[1.5svh]"
      >
        {ITEMS.map((item) => (
          <li key={item.href} className="text-[clamp(1.2rem,2.6vw,2.8rem)] font-[900]">
            <a href={item.href} className="sketch-hover inline-flex items-baseline gap-[0.2em] text-inherit no-underline transition-colors hover:text-[var(--color-red)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-red)]">
              <span className="-my-[0.06em] inline-block overflow-hidden py-[0.06em] text-[0.48em] text-[var(--color-red)]">
                <span data-list-word className="inline-block">{item.number}</span>
              </span>
              <span className="inline-flex gap-[0.25em]">
                {item.title.split(' ').map((word, i) => (
                  <span key={i} className="-my-[0.06em] inline-block overflow-hidden py-[0.06em]">
                    <span data-list-word className="inline-block">{word}</span>
                  </span>
                ))}
              </span>
            </a>
          </li>
        ))}
      </ul>

      {/* ---------- LAYER A (upar): poora preloader panel, ye shrink hota hai ---------- */}
      <div
        data-scroll-panel
        className="absolute inset-0 z-[5] overflow-hidden"
        style={{ backgroundColor: SKY }}
      >
        <div data-scroll-inner className="absolute inset-0">
          {/* content: phase 1 mein ye upar scroll hota hai */}
          <div data-scroll-content className="absolute inset-0">
            {/* bada title + side me date */}
            <div data-scroll-title className="absolute left-1/2 top-[24%] w-[64vw] -translate-x-1/2 max-[700px]:top-[28%] max-[700px]:w-[86vw]">
              <p className="absolute right-full top-0 mr-[0.9vw] whitespace-nowrap font-serif text-[clamp(0.7rem,1vw,1.2rem)] font-bold italic leading-none tracking-[-0.06em] text-[var(--color-yellow-alt)] max-[700px]:bottom-full max-[700px]:left-0 max-[700px]:right-auto max-[700px]:top-auto max-[700px]:mb-3" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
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
                        className="fill-[var(--color-yellow-alt)] font-['ABC_Diatype_Compressed',Impact,sans-serif] font-[900]"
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

            <button type="button" onClick={onEnter} disabled={!isReady} aria-label="Open listening options" className="sketch-hover group absolute bottom-[14.5%] left-1/2 z-10 flex -translate-x-1/2 cursor-pointer items-center gap-[0.4rem] border-0 bg-transparent p-[0.35rem] font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.35rem,2.1vw,2.5rem)] font-[900] leading-none text-[var(--color-red-alt)] disabled:cursor-wait max-[700px]:bottom-[10%]">
              <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] flex-none origin-right bg-current" aria-hidden="true" />
              <span className="min-w-[28px] text-center tabular-nums">
                <RevealText text={isReady ? 'LISTEN' : `${progress}%`} className="min-w-[28px] text-center tabular-nums" />
              </span>
              <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] flex-none origin-left bg-current" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* cloud-blob wipe: beige blobs visual khate hain, phir portrait blob-mask se reveal hoti hai */}
        <CloudBlobWipe portraitSrc={portraitImage} />
      </div>

      {/* red line: scroll trigger hit hote hi dikhti hai aur panel ke saath shrink hoti hai */}
      <div
        data-scroll-frame
        className="pointer-events-none absolute z-[6] box-border opacity-0"
        style={{ border: `${FRAME_BORDER}px dotted ${RED}` }}
      />
      </div>
    </main>
  )
}
