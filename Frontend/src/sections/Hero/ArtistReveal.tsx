import type { ReactNode } from 'react'

export const FRAME_PAD = 10
export const FRAME_BORDER = 2

type ArtistRevealProps = {
  variant: 'mobile' | 'desktop'
  portraitSrc: string
  leftWord: string
  rightWord: string
  children?: ReactNode
}

export default function ArtistReveal({ variant, portraitSrc, leftWord, rightWord, children }: ArtistRevealProps) {
  if (variant === 'mobile') {
    return (
      <section className="relative hidden flex-col items-center bg-[var(--color-cream-alt)] px-5 pb-12 pt-10 text-[var(--color-ink)] max-[700px]:flex">
        <h2 className="m-0 text-center font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(3.8rem,15vw,6rem)] font-[900] leading-[0.82] tracking-[-0.05em] text-[var(--color-red-alt)]">{leftWord}<br />{rightWord}</h2>
        <div className="mt-5 w-[min(72vw,340px)] border-2 border-[var(--color-red-alt)] p-1.5">
          <img src={portraitSrc} alt="Justin Bieber portrait" className="block aspect-[3/4] w-full bg-black object-cover object-top" />
        </div>
        {children}
      </section>
    )
  }

  return (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute left-[3vw] right-[calc(50%+min(15vw,220px)+1vw)] top-1/2 z-[1] flex -translate-y-1/2 justify-end text-right max-[700px]:hidden">
        <span data-word-left className="block select-none whitespace-nowrap font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(5rem,22vw,27rem)] font-[900] leading-[0.8] tracking-[-0.055em] text-[var(--color-red-alt)]">{leftWord}</span>
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute left-[calc(50%+min(15vw,220px)+1vw)] right-[3vw] top-1/2 z-[1] -translate-y-1/2 text-left max-[700px]:hidden">
        <span data-word-right className="block select-none whitespace-nowrap font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(5rem,22vw,27rem)] font-[900] leading-[0.8] tracking-[-0.055em] text-[var(--color-red-alt)]">{rightWord}</span>
      </span>
      <div data-scroll-frame className="pointer-events-none absolute z-[6] box-border opacity-0" style={{ border: `${FRAME_BORDER}px dotted var(--color-red-alt)` }} />
    </>
  )
}
