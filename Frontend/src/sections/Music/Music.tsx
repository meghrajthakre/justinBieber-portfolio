import { useContext, useEffect } from 'react'
import artistImage from '../../assets/images/artist/jbMusicPic.jpg'
import { MusicSheetCloseContext } from '../../components/common/MusicSheetContext'
import CloseButton from '../../components/common/CloseButton'

const platforms = [
  { name: 'Spotify', href: 'https://open.spotify.com/search/Justin%20Bieber', icon: 'spotify' },
  { name: 'Apple Music', href: 'https://music.apple.com/us/search?term=Justin%20Bieber', icon: 'apple' },
  { name: 'Amazon Music', href: 'https://music.amazon.com/search/Justin%20Bieber', icon: 'amazon' },
  { name: 'Deezer', href: 'https://www.deezer.com/search/Justin%20Bieber', icon: 'deezer' },
  { name: 'SoundCloud', href: 'https://soundcloud.com/search?q=Justin%20Bieber', icon: 'soundcloud' },
  { name: 'Beatport', href: 'https://www.beatport.com/search?q=Justin%20Bieber', icon: 'beatport' },
  { name: 'YouTube Music', href: 'https://music.youtube.com/search?q=Justin%20Bieber', icon: 'youtube' },
]

function PlatformIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    spotify: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 14.5a.75.75 0 0 1-1.03.25c-2.8-1.72-6.35-2.1-10.54-1.16a.75.75 0 1 1-.33-1.46c4.58-1.05 8.5-.6 11.66 1.34.35.21.46.67.24 1.03Zm1.47-3.28a.94.94 0 0 1-1.29.31c-3.23-1.99-8.16-2.57-11.98-1.41a.94.94 0 1 1-.55-1.8c4.37-1.33 9.8-.69 13.51 1.6.44.27.58.85.31 1.3Zm.13-3.4c-3.88-2.3-10.28-2.52-13.99-1.39a1.13 1.13 0 1 1-.66-2.16c4.26-1.29 11.34-1.04 15.81 1.62a1.13 1.13 0 0 1-1.16 1.94Z',
    apple: 'M16.4 1.5c.1 1.2-.4 2.3-1.2 3.2-.8.9-2.1 1.6-3.4 1.5-.2-1.1.4-2.3 1.2-3.1.8-.9 2.2-1.6 3.4-1.6ZM20.5 17c-.6 1.4-.9 2-1.7 3.2-1.1 1.6-2.5 3.5-4.3 3.5-1.6 0-2.1-1-4.3-1-2.2 0-2.7 1-4.3 1-1.8 0-3.2-1.7-4.3-3.3C-1.7 15.8.4 8.8 5.1 8.5c1.8-.1 3.2 1.2 4.3 1.2 1.1 0 2.8-1.5 4.8-1.3.8.1 3 .3 4.5 2.5-4 2.3-3.4 8 1.8 9.1Z',
    amazon: 'M5 7h13l-1.2 9H7L5 4H3V2h3l.4 3H20l-1.6 13H6.2L5 7Zm3 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
    deezer: 'M2 15h3v5H2v-5Zm4-3h3v8H6v-8Zm4-4h3v12h-3V8Zm4-3h3v15h-3V5Zm4 4h3v11h-3V9Z',
    soundcloud: 'M3 13a2 2 0 0 1 2-2c.3-2.1 2.1-3.7 4.3-3.7 2.1 0 3.8 1.4 4.2 3.4a3.8 3.8 0 0 1 1.7-.4 3.9 3.9 0 1 1 0 7.7H5a2 2 0 0 1-2-2v-3Z',
    beatport: 'M12 2a7 7 0 0 0-7 7v4.6L2.3 16.3a1 1 0 0 0 1.4 1.4l4-4A1 1 0 0 0 8 13V9a4 4 0 1 1 4 4h-1a1 1 0 1 0 0 2h1a6 6 0 0 0 0-12Zm-1 13h2a4 4 0 1 1-4 4v-1a1 1 0 1 0-2 0v1a6 6 0 1 0 6-6h-2a1 1 0 1 0 0 2Z',
    youtube: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z',
  }

  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

export default function Music() {
  const onClose = useContext(MusicSheetCloseContext)

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  return (
    <div className="relative flex h-[100svh] w-full items-center justify-center overflow-hidden bg-transparent p-3 sm:p-4 max-[700px]:p-0">
      <section
        aria-label="Listen to Justin Bieber"
        aria-modal="true"
        role="dialog"
        data-lenis-prevent
        tabIndex={0}
        className="relative h-[min(94svh,760px)] w-[min(50vw,600px)] max-w-none overflow-y-auto overscroll-contain bg-[var(--color-cream-alt)] text-[var(--color-blue-dark)] shadow-2xl max-[700px]:h-[100svh] max-[700px]:w-full max-[700px]:shadow-none"
      >
        <CloseButton onClick={onClose} />

        <div className="mx-auto -mt-12 flex w-full max-w-[660px] flex-col items-center px-5 pb-14 pt-4 text-center sm:px-8">
          <img
            src={artistImage}
            alt="Justin Bieber performing"
            className="h-[min(42vw,325px)] min-h-[210px] w-[min(42vw,325px)] min-w-[210px] object-cover object-[center_24%]"
          />
          <h1 className="mt-3 whitespace-nowrap font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[clamp(3.5rem,10.2vw,7.5rem)] font-black uppercase leading-[0.98] tracking-[-0.035em] text-[var(--color-blue-dark)]">
            Justin Bieber
          </h1>
          <p className="mt-4 font-sans text-lg text-[var(--color-blue-dark)]">Listen now</p>

          <div className="mt-10 flex w-full flex-col gap-[18px] text-left">
            {platforms.map((platform) => (
              <a
                key={platform.name}
                href={platform.href}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-[94px] items-center gap-5 bg-white px-6 py-4 text-[var(--color-blue-dark)] transition-transform hover:translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-red)] sm:px-7"
              >
                <span className="flex w-7 shrink-0 items-center justify-center">
                  <PlatformIcon name={platform.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-[0.8rem] font-semibold tracking-[0.18em] text-[#88877f]">LISTEN ON</span>
                  <span className="block truncate font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[1.65rem] font-black uppercase leading-tight">
                    {platform.name}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[1.4rem] font-black uppercase text-[var(--color-red)]">
                  <span className="h-[3px] w-7 bg-current" />
                  <span>Play</span>
                </span>
              </a>
            ))}

            <a
              href="https://www.justinbiebermusic.com/"
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[94px] items-center justify-between gap-4 bg-white px-6 py-4 text-[var(--color-blue-dark)] transition-transform hover:translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-red)] sm:px-7"
            >
              <span>
                <span className="block font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[1.55rem] font-black uppercase leading-tight">Want to stay in the loop?</span>
                <span className="block font-sans text-[0.8rem] font-semibold tracking-[0.16em] text-[#88877f]">SIGN UP FOR FUTURE UPDATES!</span>
              </span>
              <span className="flex shrink-0 items-center gap-3 font-['ABC_Diatype_Compressed',Impact,sans-serif] text-[1.4rem] font-black uppercase text-[var(--color-red)]">
                <span className="h-[3px] w-7 bg-current" />
                <span>Sign up</span>
              </span>
            </a>
          </div>

          <p className="mt-12 font-sans text-[0.8rem] tracking-[0.18em] text-[var(--color-blue)]">POWERED BY MEGHRAJ</p>
        </div>
      </section>
    </div>
  )
}
