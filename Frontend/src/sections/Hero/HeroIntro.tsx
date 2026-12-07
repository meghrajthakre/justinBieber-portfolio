import RevealText from '../../components/animations/RevealText'

type HeroIntroProps = {
  variant: 'mobile' | 'desktop'
  title: string
  date: string
  progress: number
  isReady: boolean
  onEnter: () => void
  cloudSrc: string
  artistSrc: string
}

export default function HeroIntro({
  variant,
  title,
  date,
  progress,
  isReady,
  onEnter,
  cloudSrc,
  artistSrc,
}: HeroIntroProps) {
  if (variant === 'mobile') {
    return (
      <section className="relative hidden min-h-[calc(100svh-56px)] flex-col items-center overflow-hidden bg-[var(--color-sky)] px-5 pb-10 pt-8 text-center text-[var(--color-cream)] max-[700px]:flex">
        <p className="relative z-[3] m-0 font-serif text-sm font-bold italic text-[var(--color-yellow-alt)]">{date}</p>
        <h1 className="relative z-[3] m-0 mt-3 w-full">
          <svg className="block h-auto w-full" viewBox="0 0 1330 400" aria-label={title} role="img">
            <text x="0" y="396" textLength="1330" lengthAdjust="spacingAndGlyphs" className="fill-[var(--color-yellow-alt)] font-['ABC_Diatype_Compressed',Impact,sans-serif]" fontSize="450">{title}</text>
          </svg>
        </h1>
        <img src={artistSrc} alt="Justin Bieber" className="pointer-events-none absolute bottom-0 left-1/2 z-[2] max-h-[58svh] w-[94vw] max-w-[520px] -translate-x-1/2 object-contain object-bottom" />
        <img src={cloudSrc} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-[-4%] left-1/2 z-[1] h-[48%] w-[145vw] max-w-none -translate-x-1/2 object-contain object-bottom opacity-90" />
        <button type="button" onClick={onEnter} disabled={!isReady} className="sketch-hover absolute bottom-[9%] left-1/2 z-[4] flex -translate-x-1/2 items-center gap-2 border-0 bg-transparent px-3 py-2 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-2xl font-[900] text-[var(--color-red-alt)] disabled:opacity-60">
          <span className="h-[3px] w-8 bg-current" aria-hidden="true" />
          {isReady ? 'LISTEN' : `${progress}%`}
          <span className="h-[3px] w-8 bg-current" aria-hidden="true" />
        </button>
      </section>
    )
  }

  return (
    <div data-scroll-content className="absolute inset-0">
      <div data-scroll-title className="absolute left-1/2 top-[24%] w-[64vw] -translate-x-1/2 max-[700px]:top-[28%] max-[700px]:w-[86vw]">
        <p className="absolute right-full top-0 mr-[0.9vw] whitespace-nowrap font-serif text-[clamp(0.7rem,1vw,1.2rem)] font-bold italic leading-none tracking-[-0.06em] text-[var(--color-yellow-alt)] max-[700px]:bottom-full max-[700px]:left-0 max-[700px]:right-auto max-[700px]:top-auto max-[700px]:mb-3" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          <RevealText text={date} italic />
        </p>
        <h1 aria-label={title} className="m-0 leading-none">
          <span className="-mb-[0.12em] block w-full overflow-hidden pb-[0.12em]">
            <span data-hero-word className="block w-full">
              <svg className="block h-auto w-full overflow-visible" viewBox="0 0 1330 400" aria-hidden="true">
                <text x="0" y="396" textLength="1330" lengthAdjust="spacingAndGlyphs" className="fill-[var(--color-yellow-alt)] font-['ABC_Diatype_Compressed',Impact,sans-serif] font-[900]" fontSize="450">{title}</text>
              </svg>
            </span>
          </span>
        </h1>
      </div>

      <img data-hero-image className="pointer-events-none absolute left-[50%] top-[75%] z-[20] h-auto w-[min(42vw,520px)] max-w-none -translate-x-1/2 max-[700px]:left-1/2 max-[700px]:top-[44%] max-[700px]:w-[82vw]" src={artistSrc} alt="" aria-hidden="true" />
      <img data-hero-image className="pointer-events-none absolute left-[59%] top-[58%] z-[10] h-auto w-[78vw] max-w-none -translate-x-1/2 max-[700px]:left-1/2 max-[700px]:top-[48%] max-[700px]:w-[130vw]" src={cloudSrc} alt="" aria-hidden="true" />

      <button type="button" onClick={onEnter} disabled={!isReady} aria-label="Open listening options" className="sketch-hover group absolute bottom-[14.5%] left-1/2 z-10 flex -translate-x-1/2 cursor-pointer items-center gap-[0.4rem] border-0 bg-transparent p-[0.35rem] font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(1.35rem,2.1vw,2.5rem)] font-[900] leading-none text-[var(--color-red-alt)] disabled:cursor-wait max-[700px]:bottom-[10%]">
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] flex-none origin-right bg-current" aria-hidden="true" />
        <span className="min-w-[28px] text-center tabular-nums"><RevealText text={isReady ? 'LISTEN' : `${progress}%`} className="min-w-[28px] text-center tabular-nums" /></span>
        <span className="h-1 w-[clamp(2.5rem,4vw,4rem)] flex-none origin-left bg-current" aria-hidden="true" />
      </button>
    </div>
  )
}
