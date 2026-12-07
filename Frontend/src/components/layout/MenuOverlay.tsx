import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import JBLogo from '../common/JBLogo'

type MenuOverlayProps = {
  onClose: () => void
}

// Official Justin Bieber links. Store ka alag URL ho to yahan badal do.
const LINKS = {
  site: 'https://www.justinbiebermusic.com/',
  store: 'https://www.justinbiebermusic.com/', // TODO: official store URL mile to yahan daalo
  listen: 'https://open.spotify.com/artist/1uNFoZAHBGtllmzznpCI3s',
  about: 'https://en.wikipedia.org/wiki/Justin_Bieber',
}

const chapters = ['THE BEGINNING', 'THE EVOLUTION', 'THE REINVENTION']
const menuItems = [
  { label: 'Listen', href: LINKS.listen },
  { label: 'Store', href: LINKS.store },
  { label: 'About', href: LINKS.about },
]

// Animation feel: yahin se tweak karo
const SLIDE_OPEN = 1.1 // panel upar se niche aane ka time (sec)
const SLIDE_CLOSE = 0.95 // panel wapas upar jane ka time (sec)
const SLIDE_EASE = 'expo.inOut' // shuru me dheere, beech me tez, end me bahut narm
const CURVE = '50% 16vh' // slide ke waqt neeche ka curved kinara
const FLAT = '0% 0vh' // landing par seedha
const PARALLAX = 12 // content panel se thoda peeche chalta hai (% of its height)
const ITEMS_DELAY = 0.45 // panel ke andar items kab se aana shuru ho (sec)

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function SocialLinks() {
  return (
    <div data-menu-item className="mt-16 grid w-fit grid-cols-2 gap-x-4 gap-y-3 text-[var(--color-cream)]" aria-label="Social links">
      <a href="https://www.instagram.com/justinbieber/" aria-label="Instagram" target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" /></svg>
      </a>
      <a href="https://www.tiktok.com/@justinbieber" aria-label="TikTok" target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true"><path d="M19.6 7.2a6.8 6.8 0 0 1-4.2-1.5v8.1a6.3 6.3 0 1 1-5.4-6.2v3.4a3 3 0 1 0 2 2.8V2h3.4c.2 2.3 1.8 4.1 4.2 4.5v.7Z" /></svg>
      </a>
      <a href="https://www.youtube.com/user/JustinBieberVEVO" aria-label="YouTube" target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.5v-7l6 3.5-6 3.5Z" /></svg>
      </a>
      <a href="https://www.facebook.com/JustinBieber" aria-label="Facebook" target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" /></svg>
      </a>
      <a href="https://open.spotify.com/artist/1uNFoZAHBGtllmzznpCI3s" aria-label="Spotify" target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true"><path d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm4.8 15.2a.8.8 0 0 1-1.1.3 10.8 10.8 0 0 0-7.9-1 .8.8 0 1 1-.4-1.5 12.3 12.3 0 0 1 9.1 1.1c.4.2.5.7.3 1.1Zm1.4-3a.9.9 0 0 1-1.2.3 13 13 0 0 0-9.7-1.2.9.9 0 1 1-.5-1.7 14.8 14.8 0 0 1 11 1.4c.5.2.6.8.4 1.2Zm.1-3.1a.9.9 0 0 1-1.3.3 15.7 15.7 0 0 0-11-1.3.9.9 0 1 1-.5-1.8 17.5 17.5 0 0 1 12.5 1.5c.4.3.6.9.3 1.3Z" /></svg>
      </a>
      <a href="https://music.apple.com/artist/justin-bieber/320569549" aria-label="Apple Music" target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true"><path d="M16.4 1.5c.1 1.2-.4 2.3-1.2 3.2-.8.9-2.1 1.6-3.4 1.5-.2-1.1.4-2.3 1.2-3.1.8-.9 2.2-1.6 3.4-1.6ZM20.5 17c-.6 1.4-.9 2-1.7 3.2-1.1 1.6-2.5 3.5-4.3 3.5-1.6 0-2.1-1-4.3-1-2.2 0-2.7 1-4.3 1-1.8 0-3.2-1.7-4.3-3.3C-1.7 15.8.4 8.8 5.1 8.5c1.8-.1 3.2 1.2 4.3 1.2 1.1 0 2.8-1.5 4.8-1.3.8.1 3 .3 4.5 2.5-4 2.3-3.4 8 1.8 9.1Z" /></svg>
      </a>
      <a href="https://x.com/justinbieber" aria-label="X" target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.7 5.6 22H2.4l7.3-8.4L1.8 2h6.5l4.5 6.7L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" /></svg>
      </a>
    </div>
  )
}

export default function MenuOverlay({ onClose }: MenuOverlayProps) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const isClosing = useRef(false)
  const timeline = useRef<gsap.core.Timeline | null>(null)

  const getItems = () => gsap.utils.toArray<HTMLElement>('[data-menu-item]', sectionRef.current)

  // Open: paint se pehle chhupa do, phir upar se niche
  // 1) panel curved kinare ke saath slide hota hai aur landing par seedha ho jata hai
  // 2) content parallax me thoda peeche chalta hai
  // 3) peeche ka page halka dim hota hai (depth)
  // 4) items ek ke baad ek neeche se aate hain
  useLayoutEffect(() => {
    if (prefersReducedMotion() || window.matchMedia('(max-width: 700px)').matches) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      timeline.current = tl

      tl.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power1.out' }, 0)
        .fromTo(
          sectionRef.current,
          { yPercent: -100, borderBottomLeftRadius: CURVE, borderBottomRightRadius: CURVE },
          { yPercent: 0, duration: SLIDE_OPEN, ease: SLIDE_EASE, clearProps: 'transform' },
          0,
        )
        .to(
          sectionRef.current,
          { borderBottomLeftRadius: FLAT, borderBottomRightRadius: FLAT, duration: 0.7, ease: 'power2.out', clearProps: 'borderBottomLeftRadius,borderBottomRightRadius' },
          SLIDE_OPEN - 0.75,
        )
        .fromTo(contentRef.current, { yPercent: -PARALLAX }, { yPercent: 0, duration: SLIDE_OPEN, ease: SLIDE_EASE, clearProps: 'transform' }, 0)
        .fromTo(
          getItems(),
          { y: 60, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.95, stagger: 0.07, ease: 'expo.out', clearProps: 'transform,opacity,visibility' },
          ITEMS_DELAY,
        )
    }, sectionRef)

    return () => {
      ctx.revert()
      timeline.current?.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Close: items hat jate hain, kinara curve hota hai, panel wapas upar jata hai, phir unmount
  const requestClose = useCallback(() => {
    if (isClosing.current) return
    isClosing.current = true

    if (prefersReducedMotion() || window.matchMedia('(max-width: 700px)').matches || !sectionRef.current) {
      onClose()
      return
    }

    timeline.current?.kill()
    const tl = gsap.timeline({ onComplete: onClose })
    timeline.current = tl

    tl.to(getItems(), { y: -30, autoAlpha: 0, duration: 0.4, stagger: { each: 0.04, from: 'end' }, ease: 'power2.in' }, 0)
      .to(sectionRef.current, { borderBottomLeftRadius: CURVE, borderBottomRightRadius: CURVE, duration: 0.55, ease: 'power2.in' }, 0.1)
      .to(sectionRef.current, { yPercent: -100, duration: SLIDE_CLOSE, ease: SLIDE_EASE }, 0.15)
      .to(contentRef.current, { yPercent: -PARALLAX, duration: SLIDE_CLOSE, ease: SLIDE_EASE }, 0.15)
      .to(backdropRef.current, { opacity: 0, duration: 0.7, ease: 'power1.in' }, 0.3)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [requestClose])

  return createPortal((
    <>
      {/* panel ke peeche halka dim, sirf slide ke waqt dikhta hai */}
      <div ref={backdropRef} className="pointer-events-none fixed inset-0 z-[99] bg-black/40 max-[700px]:hidden" aria-hidden="true" />

      <section ref={sectionRef} id="site-menu" className="fixed inset-0 z-[100] min-h-[100svh] overflow-y-auto bg-[var(--color-red)] text-[var(--color-cream)] will-change-transform" aria-label="Main menu">
        <div ref={contentRef}>
          <header className="relative flex h-[70px] items-center justify-between px-3 text-[clamp(0.7rem,1.2vw,1.25rem)] font-medium tracking-[-0.035em]">
            <a href={LINKS.store} target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">STORE</a>
            <a href="#home" className="sketch-hover absolute left-1/2 top-1/2 flex h-[58px] w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center max-[700px]:h-12 max-[700px]:w-[60px]" aria-label="Justin Bieber home">
              <JBLogo className="h-full w-full" aria-hidden="true" />
            </a>
            <span className="absolute left-[72%] max-[700px]:left-[70%]">EN <span className="text-[var(--color-cream)]/60">/ ES</span></span>
            <button type="button" onClick={requestClose} className="sketch-hover cursor-pointer border-0 bg-transparent p-0 text-inherit transition-opacity hover:opacity-70" aria-label="Close menu">CLOSE</button>
          </header>

          <main className="mx-auto grid w-full grid-cols-[13vw_minmax(0,1fr)_minmax(150px,20vw)] px-4 pt-[9vh] max-[700px]:grid-cols-[2.5rem_minmax(0,1fr)] max-[700px]:gap-x-2 max-[700px]:pt-[7vh]">
            <p data-menu-item className="pt-1 text-[clamp(0.8rem,1.2vw,1.25rem)] max-[700px]:col-span-2 max-[700px]:mb-6">Chapters</p>

            <ol className="m-0 list-none p-0">
              {chapters.map((chapter, index) => (
                <li key={chapter} data-menu-item className="flex items-baseline gap-3">
                  <span className="shrink-0 font-['Georgia','Times_New_Roman',serif] text-[clamp(0.7rem,0.9vw,1rem)] font-bold italic leading-none tracking-[-0.04em]">{String(index + 1).padStart(2, '0')} {'—'}</span>
                  <a href={`#chapter-${index + 1}`} onClick={requestClose} className="relative inline-block max-w-full font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(3rem,9vw,11rem)] font-black uppercase leading-[0.86] tracking-[-0.035em] transition-[translate,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] after:absolute after:bottom-[-0.08em] after:left-0 after:h-[0.06em] after:w-0 after:bg-[var(--color-yellow)] after:transition-[width] after:duration-500 hover:translate-x-3 hover:text-[var(--color-yellow)] hover:after:w-full max-[700px]:text-[clamp(2.8rem,12vw,5rem)]">
                    {chapter}
                  </a>
                </li>
              ))}
            </ol>

            <aside className="row-span-2 flex flex-col items-start pl-4 pt-2 max-[700px]:col-start-2 max-[700px]:row-span-1 max-[700px]:mt-10 max-[700px]:pl-0">
              <nav aria-label="Menu links" className="flex flex-col font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(2rem,4.3vw,4.4rem)] font-black uppercase leading-[0.98] tracking-[-0.035em]">
                {menuItems.map((item) => (
                  <a key={item.label} data-menu-item href={item.href} target="_blank" rel="noreferrer" className="sketch-hover transition-opacity hover:opacity-70">{item.label}</a>
                ))}
              </nav>
              <SocialLinks />
            </aside>
          </main>
        </div>
      </section>
    </>
  ), document.body)
}
