import '../../styles/sketch-hover.css'

export default function SketchHoverDefs() {
  return (
    <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
      {[1, 2, 3].map((seed) => (
        <filter key={seed} id={`sketch-${seed}`} x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={seed} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ))}
    </svg>
  )
}
