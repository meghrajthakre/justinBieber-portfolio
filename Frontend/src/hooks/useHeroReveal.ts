import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'

// Yahin se feel tweak karo
const HERO_REVEAL_DELAY = 0.3 // reveal shuru hone se pehle ka wait (sec)
const GROUP_GAP = 0.12 // ek text group ke baad agla group kitni der baad shuru ho (sec)
const WORD_STAGGER = 0.075 // group ke andar ek word se agle word ka gap (sec)
const WORD_EASE = 'expo.out' // lamba, bahut smooth settle hone wala ease
const IMAGE_EASE = 'power3.inOut'

export function useHeroReveal(scope: RefObject<HTMLElement | null>) {
  // useLayoutEffect: paint se pehle hide, to flash nahi aata
  useLayoutEffect(() => {
    const root = scope.current
    if (!root) return
    if (window.matchMedia('(max-width: 700px)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const images = gsap.utils.toArray<HTMLElement>('[data-hero-image]')
      const words = gsap.utils.toArray<HTMLElement>('[data-hero-word]')
      const timeline = gsap.timeline({ delay: HERO_REVEAL_DELAY })

      // images: neeche se upar wipe + halka fade
      if (images.length) {
        timeline.fromTo(
          images,
          { clipPath: 'inset(100% 0% 0% 0%)', autoAlpha: 0, willChange: 'clip-path, opacity' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            autoAlpha: 1,
            duration: 1.8,
            stagger: 0.14,
            ease: IMAGE_EASE,
            clearProps: 'clipPath,opacity,willChange',
          },
          0,
        )
      }

      // words ko unke text-group (RevealText) ke hisaab se baanto.
      // Stagger group ke andar chalta hai, isliye title / date / button
      // alag-alag lagbhag saath me shuru hote hain, ek lambi line me nahi.
      const groups = new Map<Element, HTMLElement[]>()
      words.forEach((word) => {
        const key = word.closest('[data-reveal-text]') ?? word
        groups.set(key, [...(groups.get(key) ?? []), word])
      })

      let groupIndex = 0
      groups.forEach((group) => {
        // bada element (jaise SVG title) thoda lamba chale, chhota text normal
        const height = Math.max(...group.map((word) => word.offsetHeight))
        const isSmallText = height < 80
        const duration = gsap.utils.clamp(1, 1.6, 0.9 + height / 500)

        timeline.fromTo(
          group,
          {
            yPercent: 120, // apni hi height ke neeche se (mask ke bahar)
            skewY: isSmallText ? 4 : 0, // chhote words par halka sa tilt, settle hote waqt seedha
            transformOrigin: '0% 100%',
            willChange: 'transform',
          },
          {
            yPercent: 0,
            skewY: 0,
            duration,
            stagger: WORD_STAGGER,
            ease: WORD_EASE,
            force3D: true,
            clearProps: 'transform,willChange',
          },
          0.2 + groupIndex * GROUP_GAP,
        )
        groupIndex += 1
      })
    }, root)

    return () => ctx.revert()
  }, [scope])
}
