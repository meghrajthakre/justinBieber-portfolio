import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const CX = 500
const CY = 350
const STRETCH = 1.05 // x-axis thoda chauda
const STEPS = 64 // jitni zyada steps, utni smooth curve
const COUNT = STEPS * 2

// r = ring ka size, start = shuru ka angle, sweep = lambai,
// width = motai, speed = ghoomne ki speed (minus = ulti disha)
const RINGS = [
  { r: 230, start: 3.9, sweep: 2.5, width: 28, speed: 0.22 },
  { r: 222, start: 0.2, sweep: 2.4, width: 38, speed: 0.19 },
  { r: 174, start: 1.9, sweep: 4.3, width: 44, speed: -0.3 },
  { r: 122, start: 5.3, sweep: 3.1, width: 34, speed: 0.4 },
  { r: 116, start: 2.7, sweep: 1.9, width: 24, speed: 0.46 },
]

type Ring = (typeof RINGS)[number]

// buffers reuse hote hain -> har frame par naya memory nahi banta
const xs = new Float32Array(COUNT)
const ys = new Float32Array(COUNT)

const f = (n: number) => Math.round(n * 10) / 10

function ringPath({ r, start, sweep, width, speed }: Ring, t: number, seed: number) {
  // lambai halki si saans leti hai
  const sw = sweep * (1 + 0.07 * Math.sin(t * 0.45 + seed))
  const base = start + t * speed

  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS
    const a = base + sw * u

    // tedha-medha shape jo time ke saath badalta hai
    const radius = r + 9 * Math.sin(3 * a + seed + t) + 5 * Math.sin(5 * a - t * 1.3 + seed)

    // dono sire naram taper hote hain (brush stroke jaisa), beech me motai kam-zyada
    const taper = Math.sqrt(Math.sin(Math.PI * u))
    const half = (width / 2) * (0.75 + 0.25 * Math.sin(2 * a + seed + t * 0.7)) * taper

    const cos = Math.cos(a)
    const sin = Math.sin(a)

    xs[i] = CX + (radius + half) * cos * STRETCH
    ys[i] = CY + (radius + half) * sin

    // andar wala kinara ulti taraf se store hota hai (tips duplicate nahi hote)
    if (i > 0 && i < STEPS) {
      const k = COUNT - i
      xs[k] = CX + (radius - half) * cos * STRETCH
      ys[k] = CY + (radius - half) * sin
    }
  }

  // closed Catmull-Rom -> cubic bezier: koi kone nahi, scale karne par bhi smooth
  let d = `M${f(xs[0])} ${f(ys[0])}`
  for (let i = 0; i < COUNT; i++) {
    const p0 = (i - 1 + COUNT) % COUNT
    const p2 = (i + 1) % COUNT
    const p3 = (i + 2) % COUNT
    d +=
      `C${f(xs[i] + (xs[p2] - xs[p0]) / 6)} ${f(ys[i] + (ys[p2] - ys[p0]) / 6)} ` +
      `${f(xs[p2] - (xs[p3] - xs[i]) / 6)} ${f(ys[p2] - (ys[p3] - ys[i]) / 6)} ` +
      `${f(xs[p2])} ${f(ys[p2])}`
  }
  return d + 'Z'
}

export default function SwirlLines() {
  const groupRef = useRef<SVGGElement>(null)

  useLayoutEffect(() => {
    const group = groupRef.current
    if (!group) return
    const paths = group.querySelectorAll('path')

    let t = 0
    const draw = () => paths.forEach((p, i) => p.setAttribute('d', ringPath(RINGS[i], t, i * 1.7)))
    draw()

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // delta cap: tab switch ke baad animation jhatka nahi marti
    const tick = (_time: number, delta: number) => {
      t += Math.min(delta, 50) / 1000
      draw()
    }

    // sirf tabhi chalao jab screen par dikh raha ho
    const target = group.ownerSVGElement ?? group
    let running = false
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        gsap.ticker.add(tick)
        running = true
      } else if (!entry.isIntersecting && running) {
        gsap.ticker.remove(tick)
        running = false
      }
    })
    io.observe(target)

    return () => {
      io.disconnect()
      if (running) gsap.ticker.remove(tick)
    }
  }, [])

  return (
    <g ref={groupRef} fill="var(--color-cream-alt)">
      {RINGS.map((_, i) => (
        <path key={i} />
      ))}
    </g>
  )
}