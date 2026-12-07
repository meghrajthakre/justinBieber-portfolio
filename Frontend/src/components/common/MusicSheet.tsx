import { useCallback, useLayoutEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { MusicSheetCloseContext } from './MusicSheetContext'

type MusicSheetProps = {
  onClosed: () => void // close animation khatam hone ke baad (ab unmount karo)
  children: ReactNode
}

const OPEN = { duration: 1, ease: 'power4.out' } // neeche se upar aana
const CLOSE = { duration: 0.8, ease: 'power3.inOut' } // wapas neeche jana

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(max-width: 700px)').matches

export default function MusicSheet({ onClosed, children }: MusicSheetProps) {
  const sheet = useRef<HTMLDivElement>(null)
  const isClosing = useRef(false)
  const closeTween = useRef<gsap.core.Tween | null>(null)

  // Open: paint se pehle neeche chhupa do, phir slide up (flash nahi aata)
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.fromTo(sheet.current, { yPercent: 100 }, { yPercent: 0, ...OPEN, clearProps: 'transform' })
    })

    return () => {
      ctx.revert()
      closeTween.current?.kill()
    }
  }, [])

  // Close: slide down, phir parent ko batao
  const close = useCallback(() => {
    if (isClosing.current) return
    isClosing.current = true

    if (prefersReducedMotion() || !sheet.current) {
      onClosed()
      return
    }

    closeTween.current = gsap.to(sheet.current, { yPercent: 100, ...CLOSE, onComplete: onClosed })
  }, [onClosed])

  return (
    <div ref={sheet} className="fixed inset-0 z-50 will-change-transform">
      <MusicSheetCloseContext.Provider value={close}>{children}</MusicSheetCloseContext.Provider>
    </div>
  )
}
