import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

type RollingTextProps = {
  /** jo text dikhana hai. Badalte hi changed digits/words roll hote hain */
  value: string
  /** 1 = naya text neeche se upar aata hai (aage scroll), -1 = upar se neeche (peeche scroll) */
  direction: 1 | -1
  /** 'char' = ek-ek digit/letter (year ke liye), 'word' = ek-ek word (title ke liye) */
  mode?: 'char' | 'word'
  /** do changed units ke beech delay (sec) */
  stagger?: number
  duration?: number
  /** line-height (em). Parent ke font-size ke hisaab se, mask isi se banta hai */
  lineHeight?: number
  className?: string
}

const GAP = 0.14 // em: stacked items ke beech ka gap (chhota = roll seamless lagta hai)
const PAD_Y = 0.06 // em: mask ke upar/neeche extra jagah (glyph kat na jaye)
const PAD_X = 0.08 // em: mask ke left/right extra jagah (negative letter-spacing se digit kat jata tha)
const EASE = 'power3.inOut'

const splitUnits = (text: string, mode: 'char' | 'word') =>
  mode === 'word' ? text.split(' ') : Array.from(text)

type Anim = { from: string; to: string; dir: 1 | -1 }

export default function RollingText({
  value,
  direction,
  mode = 'char',
  stagger = 0.08,
  duration = 0.95,
  lineHeight = 0.72,
  className,
}: RollingTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const targetRef = useRef(value)
  const [settled, setSettled] = useState(value)
  const [anim, setAnim] = useState<Anim | null>(null)

  // 1) value badla -> from/to pair banao
  useLayoutEffect(() => {
    if (value === targetRef.current) return
    const from = targetRef.current
    targetRef.current = value

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAnim(null)
      setSettled(value)
      return
    }
    setAnim({ from, to: value, dir: direction })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  // 2) stacked items render hone ke baad sirf changed units ke columns roll karo
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!anim || !root) return

    const cols = root.querySelectorAll<HTMLElement>('[data-roll]')
    if (!cols.length) {
      setSettled(anim.to)
      setAnim(null)
      return
    }

    const forward = anim.dir === 1
    const tween = gsap.fromTo(
      cols,
      { yPercent: forward ? 0 : -50 },
      {
        yPercent: forward ? -50 : 0,
        duration,
        ease: EASE,
        stagger: { each: stagger, from: forward ? 'start' : 'end' },
        onComplete: () => {
          setSettled(anim.to)
          setAnim(null)
        },
      },
    )
    return () => {
      tween.kill()
    }
  }, [anim, duration, stagger])

  // 3) roll khatam: transform saaf karo (DOM commit ke baad, paint se pehle -> koi pop nahi)
  useLayoutEffect(() => {
    if (anim) return
    const root = rootRef.current
    if (root) gsap.set(root.querySelectorAll('[data-col]'), { clearProps: 'transform' })
  }, [anim])

  const from = anim ? anim.from : settled
  const to = anim ? anim.to : settled
  const fromUnits = splitUnits(from, mode)
  const toUnits = splitUnits(to, mode)
  const count = Math.max(fromUnits.length, toUnits.length)

  return (
    <span ref={rootRef} className={className} style={{ lineHeight }}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {Array.from({ length: count }, (_, i) => {
          const a = fromUnits[i] ?? ''
          const b = toUnits[i] ?? ''
          const space = mode === 'word' && i < count - 1 ? ' ' : ''
          const changing = !!anim && a !== b

          // har unit hamesha ek hi mask (slot) mein rehti hai: structure kabhi badalta nahi,
          // sirf andar ke items [purana, naya] ho jate hain -> animation ke end mein koi jump nahi
          const items = changing ? (anim.dir === 1 ? [a, b] : [b, a]) : [b]

          return (
            <Fragment key={i}>
              <span
                className="inline-block box-content overflow-hidden align-top"
                style={{
                  height: `${lineHeight}em`,
                  paddingBlock: `${PAD_Y}em`,
                  marginBlock: `-${PAD_Y}em`,
                  paddingInline: `${PAD_X}em`,
                  marginInline: `-${PAD_X}em`,
                }}
              >
                <span data-col data-roll={changing ? '' : undefined} className="block will-change-transform">
                  {items.map((unit, k) => (
                    <span
                      key={k}
                      className="block whitespace-pre"
                      style={{ height: `${lineHeight + GAP}em`, lineHeight }}
                    >
                      {unit}
                    </span>
                  ))}
                </span>
              </span>
              {space}
            </Fragment>
          )
        })}
      </span>
    </span>
  )
}