import justinBieber from '../../assets/images/hero/justin-bieber.png'
import Navbar from '../../components/layout/Navbar'

export default function Hero() {
  return (
    <main className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#42649f] p-[clamp(1.5rem,7vw,7rem)]" id="home">
      <Navbar />
      <p className="absolute left-[clamp(1.5rem,7vw,7rem)] top-[calc(70px+clamp(1rem,2vw,2rem))] z-10 m-0 text-xs tracking-[0.2em] text-[#e8f52e]">THE OFFICIAL FAN EXPERIENCE</p>
      <h1 className="relative z-[-1] m-0 font-['ABC_Diatype_Compressed',sans-serif] text-[clamp(5rem,17vw,17rem)] font-[900] leading-[0.78] tracking-[-0.07em] text-[#f2f0e7] max-[700px]:text-[clamp(5rem,22vw,10rem)]">JUSTIN<br />BIEBER</h1>
      <img className="absolute bottom-0 right-[12%] z-[-1] w-[min(62vw,920px)] max-h-[92svh] object-contain object-bottom max-[700px]:right-0 max-[700px]:w-[min(110vw,660px)] max-[700px]:max-h-[90svh]" src={justinBieber} alt="Justin Bieber performing" />
      <a className="absolute bottom-[clamp(1.5rem,4vw,3rem)] right-[clamp(1.5rem,7vw,7rem)] flex items-center gap-3 text-[0.7rem] tracking-[0.15em] text-[#f2f0e7] no-underline" href="#about">SCROLL TO EXPLORE <span className="text-xl text-[#e8f52e]" aria-hidden="true">↓</span></a>
    </main>
  )
}
