import { useState } from 'react'
import JBLogo from '../common/JBLogo'
import SketchHoverDefs from '../common/SketchHoverDefs'
import MenuOverlay from './MenuOverlay'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <header data-scroll-navbar className="sticky top-0 z-20 h-[70px] w-full text-[var(--color-cloud)] max-[700px]:h-14 max-[700px]:bg-[var(--color-sky)]">
        <SketchHoverDefs />
        <nav className="relative flex h-full items-center justify-between px-3 text-[clamp(0.7rem,1.2vw,1.25rem)] font-medium tracking-[-0.035em]" aria-label="Main navigation">
          <span className="sketch-hover cursor-pointer max-[700px]:hidden">STORE</span>
          <span className="sketch-hover absolute left-[22.5%] cursor-pointer max-[700px]:left-[20%] max-[700px]:hidden">STAY TUNED</span>
          <a className="sketch-hover absolute left-1/2 top-1/2 flex h-[58px] w-[76px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center text-current max-[700px]:h-12 max-[700px]:w-[60px]" href="#home" aria-label="Justin Bieber home">
            <JBLogo className="h-full w-full" aria-hidden="true" />
          </a>
          <span className="sketch-hover absolute left-[72%] cursor-pointer text-current max-[700px]:left-[70%] max-[700px]:hidden">EN <span className="opacity-60">/ ES</span></span>
          <button type="button" onClick={() => setMenuOpen(true)} className="sketch-hover cursor-pointer border-0 bg-transparent p-0 text-inherit" aria-expanded={menuOpen} aria-controls="site-menu">MENU</button>
        </nav>
      </header>
      {menuOpen && <MenuOverlay onClose={() => setMenuOpen(false)} />}
    </>
  )
}
