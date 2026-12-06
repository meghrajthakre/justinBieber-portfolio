type RevealTextProps = {
  text: string
  className?: string
  italic?: boolean
}

// Har word apne mask (overflow-hidden) ke andar hai.
// useHeroReveal in words ko [data-hero-word] se pakadta hai aur
// [data-reveal-text] se group banata hai (stagger group ke andar chalta hai).
export default function RevealText({ text, className = '', italic = false }: RevealTextProps) {
  const parts = text.split(/(\s+)/)
  const maskClass = italic
    ? 'mr-[-0.1em] inline-block overflow-hidden pb-[0.12em] pr-[0.1em] align-top -mb-[0.12em]'
    : 'mr-[-0.12em] inline-block overflow-hidden pb-[0.12em] align-top -mb-[0.12em]'

  return (
    <span data-reveal-text aria-label={text} className={className}>
      {parts.map((part, index) => {
        if (/^\s+$/.test(part)) return part
        if (!part) return null

        return (
          <span key={`word-${index}`} aria-hidden="true" className={maskClass}>
            <span data-hero-word className="inline-block">
              {part}
            </span>
          </span>
        )
      })}
    </span>
  )
}