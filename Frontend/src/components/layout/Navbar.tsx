import JBLogo from '../common/JBLogo'
import SketchHoverDefs from '../common/SketchHoverDefs'

export default function Navbar() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 h-[70px] bg-[#42649f] text-[#f2f0e7]">
      <SketchHoverDefs />
      <nav className="relative flex h-full items-center justify-between px-3 text-[clamp(0.7rem,1.2vw,1.25rem)] font-medium tracking-[-0.035em]" aria-label="Main navigation">
        <span className="sketch-hover cursor-pointer">STORE</span>
        <span className="sketch-hover absolute left-[22.5%] cursor-pointer max-[700px]:left-[20%]">STAY TUNED</span>
        <a className="sketch-hover absolute left-1/2 top-1/2 flex h-[58px] w-[76px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center text-[#f2f0e7] max-[700px]:h-12 max-[700px]:w-[60px]" href="#home" aria-label="Justin Bieber home">
          <JBLogo className="h-full w-full" aria-hidden="true" />
        </a>
        <span className="sketch-hover absolute left-[72%] cursor-pointer text-[#f2f0e7] max-[700px]:left-[70%]">EN <span className="text-[#aebed7]">/ ES</span></span>
        <span className="sketch-hover cursor-pointer">MENU</span>
      </nav>
    </header>
  )
}
