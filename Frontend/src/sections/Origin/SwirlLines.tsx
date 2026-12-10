import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// r = ring ka size, start = shuru ka angle, sweep = lambai,
// width = motai, speed = ghoomne ki speed (minus = ulti disha)
const RINGS = [
  { r: 230, start: 3.9, sweep: 2.5, width: 26, speed: 0.22 },
  { r: 224, start: 0.2, sweep: 2.4, width: 36, speed: 0.22 },
  { r: 174, start: 1.9, sweep: 4.3, width: 42, speed: -0.3 },
  { r: 122, start: 5.3, sweep: 3.1, width: 32, speed: 0.4 },
  { r: 116, start: 2.7, sweep: 1.9, width: 22, speed: 0.4 },
]

type Ring = (typeof RINGS)[number]

function ringPath({ r, start, sweep, width, speed }: Ring, time: number, seed: number) {
  const steps = 60
  const outer: string[] = []
  const inner: string[] = []
  let first = 0
  let last = 0

  for (let i = 0; i <= steps; i++) {
    const a = start + time * speed + (sweep * i) / steps
    // tedha-medha shape jo time ke saath badalta hai
    const radius = r + 9 * Math.sin(3 * a + seed + time) + 5 * Math.sin(5 * a - time * 1.3 + seed)
    // motai kahin zyada, kahin kam
    const half = (width / 2) * (0.75 + 0.25 * Math.sin(2 * a + seed + time * 0.7))
    const point = (d: number) =>
      `${(500 + d * Math.cos(a) * 1.05).toFixed(1)} ${(350 + d * Math.sin(a)).toFixed(1)}`

    outer.push(point(radius + half))
    inner.push(point(radius - half))
    if (i === 0) first = half
    if (i === steps) last = half
  }

  // dono sire gol
  return `M${outer.join('L')}A${last} ${last} 0 0 1 ${inner[steps]}L${inner
    .reverse()
    .join('L')}A${first} ${first} 0 0 1 ${outer[0]}Z`
}

export default function SwirlLines() {
  const groupRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const paths = groupRef.current?.querySelectorAll('path')
    if (!paths) return

    const draw = (time: number) => {
      paths.forEach((path, i) => path.setAttribute('d', ringPath(RINGS[i], time, i * 1.7)))
    }
    draw(0)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.ticker.add(draw)
    return () => gsap.ticker.remove(draw)
  }, [])

  return (
    <g ref={groupRef} fill="var(--color-cream-alt)">
      {RINGS.map((_, i) => (
        <path key={i} />
      ))}
    </g>
  )
}