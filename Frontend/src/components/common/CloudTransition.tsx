import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import gsap from 'gsap'

type CloudTransitionProps = {
  onCovered: () => void // Hero page kholo
  onDone: () => void // tukde nikal gaye: overlay hatao
}

const CRACK = 0.55 // darar failne ka time (sec)
const SPREAD = 0.3 // beech se bahar tak tootne ka antar (sec)
const FALL = 2 // tukde kitni der udte hain (sec)

type Point = { x: number; y: number }

function loadImage(src: string) {
  const image = new Image()
  image.src = src
  return image.decode().then(() => image)
}

// Preloader ke logo, image aur ENTER ko ek canvas par utaar lo
async function takeSnapshot(page: HTMLElement, ratio: number) {
  const canvas = document.createElement('canvas')
  canvas.width = window.innerWidth * ratio
  canvas.height = window.innerHeight * ratio
  const context = canvas.getContext('2d')!
  context.scale(ratio, ratio)

  for (const element of page.querySelectorAll<HTMLElement | SVGElement>(':scope > svg, :scope > img, :scope > button > span')) {
    const box = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    context.globalAlpha = Number(style.opacity)

    if (element instanceof HTMLImageElement) {
      // object-contain object-bottom jaisa hi draw karo
      const scale = Math.min(box.width / element.naturalWidth, box.height / element.naturalHeight)
      const width = element.naturalWidth * scale
      const height = element.naturalHeight * scale
      context.drawImage(element, box.left + (box.width - width) / 2, box.bottom - height, width, height)
    } else if (element instanceof SVGElement) {
      if (element.querySelector('filter')) continue // SketchHoverDefs
      const copy = element.cloneNode(true) as SVGElement
      copy.removeAttribute('class')
      copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
      copy.setAttribute('width', String(box.width))
      copy.setAttribute('height', String(box.height))
      copy.style.color = style.color
      const source = new XMLSerializer().serializeToString(copy)
      const image = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`)
      context.drawImage(image, box.left, box.top, box.width, box.height)
    } else if (element.textContent) {
      context.fillStyle = style.color
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(element.textContent, box.left + box.width / 2, box.top + box.height / 2)
    } else {
      context.fillStyle = style.color // ENTER ke side wali lines
      context.fillRect(box.left, box.top, box.width, box.height)
    }
  }
  return canvas
}

// is tukde me image ya text ka koi hissa hai ya nahi
function hasContent(pixels: Uint8ClampedArray, width: number, height: number) {
  for (let row = 0; row < height; row += 3) {
    for (let column = 0; column < width; column += 3) {
      if (pixels[(row * width + column) * 4 + 3] >= 40) return true
    }
  }
  return false
}

// snapshot ko tede-mede triangle tukdon me kaato
function makeShards(snapshot: HTMLCanvasElement, cell: number) {
  const { width, height } = snapshot
  const columns = Math.ceil(width / cell)
  const rows = Math.ceil(height / cell)
  const impact = { x: width / 2, y: height * 0.55 } // yahin se darar shuru hogi
  const farthest = Math.hypot(width / 2, height * 0.55)
  const jitter = () => gsap.utils.random(-0.35, 0.35) * cell

  const points: Point[][] = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, column) => ({ x: column * cell + jitter(), y: row * cell + jitter() })),
  )

  const shards = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = points[row][column]
      const b = points[row][column + 1]
      const c = points[row + 1][column + 1]
      const d = points[row + 1][column]
      const triangles = Math.random() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]

      for (const corners of triangles) {
        const left = Math.floor(Math.min(...corners.map((point) => point.x))) - 2
        const top = Math.floor(Math.min(...corners.map((point) => point.y))) - 2
        const w = Math.ceil(Math.max(...corners.map((point) => point.x))) - left + 2
        const h = Math.ceil(Math.max(...corners.map((point) => point.y))) - top + 2
        const center = {
          x: (corners[0].x + corners[1].x + corners[2].x) / 3,
          y: (corners[0].y + corners[1].y + corners[2].y) / 3,
        }

        // har tukda apne chhote canvas par, taaki animation halka rahe
        const piece = document.createElement('canvas')
        piece.width = w
        piece.height = h
        const context = piece.getContext('2d', { willReadFrequently: true })!
        context.beginPath()
        for (const point of corners) {
          // 1px bada, taaki tukdon ke beech jhirri na dikhe
          const length = Math.hypot(point.x - center.x, point.y - center.y) || 1
          context.lineTo(
            point.x + (point.x - center.x) / length - left,
            point.y + (point.y - center.y) / length - top,
          )
        }
        context.closePath()
        context.clip()
        context.drawImage(snapshot, -left, -top)

        // khaali tukde chhod do
        if (!hasContent(context.getImageData(0, 0, w, h).data, w, h)) continue

        const distance = Math.hypot(center.x - impact.x, center.y - impact.y)
        const angle = Math.atan2(center.y - impact.y, center.x - impact.x)
        const force = gsap.utils.random(0.08, 0.22) * height

        shards.push({
          piece,
          corners,
          center,
          offsetX: left - center.x,
          offsetY: top - center.y,
          reach: distance / farthest, // 0 = beech me, 1 = sabse door
          moveX: Math.cos(angle) * force,
          moveY: Math.sin(angle) * force * 0.6,
          gravity: gsap.utils.random(0.2, 0.5) * height,
          spin: gsap.utils.random(-1.6, 1.6),
        })
      }
    }
  }
  return shards
}

export default function CloudTransition({ onCovered, onDone }: CloudTransitionProps) {
  const backdrop = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let cancelled = false
    const tweens: gsap.core.Animation[] = []

    async function start() {
      const page = document.querySelector('main')
      if (
        !page ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        window.matchMedia('(max-width: 700px)').matches
      ) {
        onCovered()
        onDone()
        return
      }

      const ratio = Math.min(window.devicePixelRatio, 2)
      const cell = Math.round(Math.max(55, window.innerWidth / 18) * ratio)
      const color = getComputedStyle(page).backgroundColor
      const snapshot = await takeSnapshot(page, ratio)
      if (cancelled) return
      const shards = makeShards(snapshot, cell)

      const canvas = screen.current!
      canvas.width = snapshot.width
      canvas.height = snapshot.height
      const context = canvas.getContext('2d')!

      const draw = (time: number) => {
        context.globalAlpha = 1
        context.globalCompositeOperation = 'source-over'
        context.clearRect(0, 0, canvas.width, canvas.height)

        if (time < CRACK) {
          // pehle poori image, uske upar beech se failti darar
          context.drawImage(snapshot, 0, 0)
          const radius = (time / CRACK) ** 0.7
          context.globalCompositeOperation = 'source-atop' // darar sirf image par
          context.strokeStyle = 'rgba(255,255,255,0.85)'
          context.lineWidth = 1.2 * ratio
          context.beginPath()
          for (const { corners, reach } of shards) {
            if (reach > radius) continue
            context.moveTo(corners[0].x, corners[0].y)
            context.lineTo(corners[1].x, corners[1].y)
            context.lineTo(corners[2].x, corners[2].y)
            context.closePath()
          }
          context.stroke()
          return
        }

        // phir tukde: beech wale pehle, bahar wale baad me
        for (const shard of shards) {
          const progress = gsap.utils.clamp(0, 1, (time - CRACK - shard.reach * SPREAD) / FALL)
          if (progress === 1) continue
          const move = 1 - (1 - progress) ** 3
          context.save()
          context.globalAlpha = 1 - progress ** 2
          context.translate(
            shard.center.x + shard.moveX * move,
            shard.center.y + shard.moveY * move + shard.gravity * progress ** 2,
          )
          context.rotate(shard.spin * progress ** 1.5)
          const scale = 1 - 0.35 * progress
          context.scale(scale, scale)
          context.drawImage(shard.piece, shard.offsetX, shard.offsetY)
          context.restore()
        }
      }

      draw(0)
      backdrop.current!.style.backgroundColor = color
      flushSync(onCovered) // Hero peeche mount ho gaya, abhi backdrop se dhaka hai

      const clock = { time: 0 }
      const end = CRACK + SPREAD + FALL
      tweens.push(
        gsap.to(clock, { time: end, duration: end, ease: 'none', onUpdate: () => draw(clock.time), onComplete: onDone }),
        gsap.to(backdrop.current, { opacity: 0, duration: 0.9, delay: CRACK + 0.2, ease: 'power1.inOut' }),
        gsap.fromTo(
          '.page [data-reveal]',
          { y: 80, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, delay: CRACK + 0.7, stagger: 0.12, ease: 'power3.out', clearProps: 'all' },
        ),
      )
    }

    // kuch fail ho to bhi Hero khul jaye
    start().catch((error) => {
      console.error(error)
      onCovered()
      onDone()
    })

    return () => {
      cancelled = true
      tweens.forEach((tween) => tween.kill())
    }
    // sirf ek baar chalana hai
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <div ref={backdrop} className="absolute inset-0" />
      <canvas ref={screen} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
