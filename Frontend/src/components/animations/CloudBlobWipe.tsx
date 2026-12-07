import { useId } from 'react'

type CloudBlobWipeProps = {
  portraitSrc: string
}

// Circles / sizes sab Preloader ke build() mein JS se set hote hain.
// Yahan sirf SVG ka structure + goo filter hai.
export default function CloudBlobWipe({ portraitSrc }: CloudBlobWipeProps) {
  const uid = useId().replaceAll(':', '')
  const gooId = `cloud-blob-goo-${uid}`
  const revealMaskId = `cloud-blob-mask-${uid}`

  return (
    <svg
      data-scroll-wipe
      aria-hidden="true"
      className="pointer-events-none absolute z-[30]"
      style={{ willChange: 'transform' }}
    >
      <defs>
        {/*
          goo filter: sirf blur + alpha threshold (feTurbulence/displacement hata diya,
          wo har frame pe re-compute hota tha aur lag karta tha).
          Cloud jaisa bumpy edge ab multi-size circles se aata hai.
        */}
        <filter id={gooId} data-goo-filter filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur data-goo-blur in="SourceGraphic" stdDeviation="6" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"
          />
        </filter>
        <mask id={revealMaskId} data-reveal-mask maskUnits="userSpaceOnUse">
          <rect data-mask-bg fill="black" />
          <g data-reveal-circles fill="white" filter={`url(#${gooId})`} />
          <rect data-reveal-fill fill="white" opacity="0" />
        </mask>
      </defs>
      <g data-cream-circles filter={`url(#${gooId})`} style={{ fill: 'var(--color-cream-alt)' }} />
      <image
        data-wipe-image
        href={portraitSrc}
        preserveAspectRatio="xMidYMid slice"
        mask={`url(#${revealMaskId})`}
      />
    </svg>
  )
}