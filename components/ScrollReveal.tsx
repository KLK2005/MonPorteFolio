'use client'

import { useEffect, useRef, ReactNode } from 'react'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  direction?: 'up' | 'left' | 'right'
  delay?: number
}

const ScrollReveal = ({ children, className = '', direction = 'up', delay = 0 }: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let cancelled = false
    const showWithoutAnimation = () => el.classList.add('visible')

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          showWithoutAnimation()
          return
        }

        try {
          const { gsap } = await import('gsap')
          if (cancelled) return

          gsap.fromTo(
            el,
            { autoAlpha: 0, x: direction === 'left' ? -24 : direction === 'right' ? 24 : 0, y: direction === 'up' ? 24 : 0 },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              duration: 0.65,
              delay: delay / 1000,
              ease: 'power2.out',
              onComplete: () => {
                el.classList.add('visible')
                gsap.set(el, { clearProps: 'opacity,visibility,transform' })
              },
            },
          )
        } catch (error) {
          console.error('Unable to load GSAP for the scroll reveal animation.', error)
          showWithoutAnimation()
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(el)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [delay, direction])

  const baseClass =
    direction === 'left' ? 'reveal-left' :
    direction === 'right' ? 'reveal-right' :
    'reveal'

  return (
    <div ref={ref} className={`${baseClass} ${className}`}>
      {children}
    </div>
  )
}

export default ScrollReveal
