'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  variant?: 'up' | 'left' | 'right' | 'scale' | 'fade'
  delay?: number
  stagger?: boolean
  staggerMs?: number
  threshold?: number
}

const CLASS_MAP = {
  up: 'reveal',
  left: 'reveal-left',
  right: 'reveal-right',
  scale: 'reveal-scale',
  fade: 'reveal-fade',
} as const

export default function ScrollReveal({
  children,
  className = '',
  variant = 'up',
  delay = 0,
  stagger = false,
  staggerMs = 85,
  threshold = 0.1,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (stagger) {
      const kids = Array.from(
        el.querySelectorAll<HTMLElement>(
          ':scope > .reveal, :scope > .reveal-left, :scope > .reveal-right, :scope > .reveal-scale, :scope > .reveal-fade',
        ),
      )
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            kids.forEach((k, i) =>
              setTimeout(() => k.classList.add('in-view'), delay + i * staggerMs),
            )
            obs.disconnect()
          }
        },
        { threshold, rootMargin: '0px 0px -40px 0px' },
      )
      obs.observe(el)
      return () => obs.disconnect()
    }

    // Single element
    const cls = CLASS_MAP[variant]
    el.classList.add(cls)
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => el.classList.add('in-view'), delay)
          obs.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [stagger, staggerMs, variant, delay, threshold])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
