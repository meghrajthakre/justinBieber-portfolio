import justinBieber from '../../assets/images/hero/justin-bieber.png'
import './hero.css'

export default function Hero() {
  return (
    <main className="hero" id="home">
      <p className="hero__eyebrow">THE OFFICIAL FAN EXPERIENCE</p>
      <h1 className="hero__title">JUSTIN<br />BIEBER</h1>
      <img className="hero__artist" src={justinBieber} alt="Justin Bieber performing" />
      <a className="hero__scroll" href="#about">SCROLL TO EXPLORE <span aria-hidden="true">↓</span></a>
    </main>
  )
}
