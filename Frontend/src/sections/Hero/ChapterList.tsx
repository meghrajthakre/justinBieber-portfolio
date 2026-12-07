const CHAPTERS = [
  { number: '01 \u2014', title: 'THE BEGINNING', href: '#chapter-1' },
  { number: '02 \u2014', title: 'THE EVOLUTION', href: '#chapter-2' },
  { number: '03 \u2014', title: 'THE REINVENTION', href: '#chapter-3' },
]

type ChapterListProps = { variant: 'mobile' | 'desktop' }

export default function ChapterList({ variant }: ChapterListProps) {
  if (variant === 'mobile') {
    return (
      <ul className="mt-7 flex w-full max-w-[420px] list-none flex-col gap-3 p-0 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.45rem,6vw,2.2rem)] font-[900] leading-none">
        {CHAPTERS.map((item) => (
          <li key={item.href}>
            <a href={item.href} className="inline-flex items-baseline gap-2 text-inherit no-underline hover:text-[var(--color-red)]">
              <span className="text-[0.48em]">{item.number}</span>{item.title}
            </a>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul data-scroll-list className="absolute bottom-[3svh] left-1/2 z-[3] m-0 -translate-x-1/2 list-none p-0 text-center font-['ABC_Diatype_Compressed',Impact,sans-serif] leading-[0.9] text-[var(--color-ink)] opacity-0 max-[700px]:bottom-[1.5svh]">
      {CHAPTERS.map((item) => (
        <li key={item.href} className="text-[clamp(1.2rem,2.6vw,2.8rem)] font-[900]">
          <a href={item.href} className="sketch-hover inline-flex items-baseline gap-[0.2em] text-inherit no-underline transition-colors hover:text-[var(--color-red)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-red)]">
            <span className="-my-[0.06em] inline-block overflow-hidden py-[0.06em] text-[0.48em] text-[var(--color-red)]"><span data-list-word className="inline-block">{item.number}</span></span>
            <span className="inline-flex gap-[0.25em]">{item.title.split(' ').map((word, index) => <span key={`${item.href}-${index}`} className="-my-[0.06em] inline-block overflow-hidden py-[0.06em]"><span data-list-word className="inline-block">{word}</span></span>)}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
