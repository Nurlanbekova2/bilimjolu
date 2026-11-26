'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  /**
   * When true: the wrapper itself is NOT hidden; instead, its direct children
   * that carry a `reveal*` class get `in-view` added with staggered delays.
   * When false (default): the wrapper itself gets the reveal class + in-view.
   */
  stagger?: boolean
  staggerMs?: number
  variant?: 'up' | 'left' | 'right' | 'scale' | 'fade'
  delay?: number
  threshold?: number
}

const CLASS_MAP = {
  up: 'reveal',
  left: 'reveal-left',
  right: 'reveal-right',
  scale: 'reveal-scale',
  fade: 'reveal-fade',
} as const

export default function AnimatedSection({
  children,
  className = '',
  stagger = false,
  staggerMs = 85,
  variant = 'up',
  delay = 0,
  threshold = 0.08,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // --- STAGGER MODE ---
    // We observe the container. When it enters the viewport, we add `in-view`
    // to each direct child that has a `reveal*` class, with index-based delay.
    if (stagger) {
      const getKids = () =>
        Array.from(
          el.querySelectorAll<HTMLElement>(
            ':scope > .reveal, :scope > .reveal-left, :scope > .reveal-right, :scope > .reveal-scale, :scope > .reveal-fade',
          ),
        )

      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            getKids().forEach((k, i) =>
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

    // --- SINGLE ELEMENT MODE ---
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
