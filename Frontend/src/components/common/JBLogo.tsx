import type { SVGProps } from 'react'

export default function JBLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-100 0 1200 800" fill="none" {...props}>
      <g transform="translate(500 400) skewX(-24) translate(-500 -400)" fill="currentColor">
        <path d="M240 40H470V520L390 600H140V430H260V485H330V150H240Z" />
        <path
          fillRule="evenodd"
          d="M510 40H800L880 120V260L820 320L880 380V520L800 600H510ZM630 150V265H740L760 245V170L740 150ZM630 375V490H740L760 470V395L740 375Z"
        />
        <path d="M100 640H960L400 790L510 685H100Z" />
      </g>
    </svg>
  )
}
