import './Preloader.css'
import artistMark from '../../assets/images/artist/jb-monogram.jpg'
import justinBieber from '../../assets/images/hero/justin-bieber.png'

type PreloaderProps = {
  onEnter: () => void
}

export default function Preloader({ onEnter }: PreloaderProps) {
  return (
    <main className="preloader" aria-label="Justin Bieber">
      <img className="preloader__monogram" src={artistMark} alt="" />
      <img
        className="preloader__artist"
        src={justinBieber}
        alt="Justin Bieber performing"
      />
      <button className="preloader__enter" type="button" onClick={onEnter}>
        <span aria-hidden="true" />
        ENTER
        <span aria-hidden="true" />
      </button>
    </main>
  )
}
