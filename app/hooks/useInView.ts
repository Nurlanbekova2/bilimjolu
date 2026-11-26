'use client'

import { useEffect, useRef, useState } from 'react'

interface UseInViewOptions {
  threshold?: number
  rootMargin?: string
  once?: boolean
}

/**
 * Returns a ref to attach to a DOM element and a boolean `inView`
 * that becomes true when the element enters the viewport.
 * Also adds/removes the `in-view` CSS class directly on the element
 * so the CSS .reveal system in globals.css works without JS state.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewOptions = {},
) {
  const { threshold = 0.15, rootMargin = '0px 0px -60px 0px', once = true } = options
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          el.classList.add('in-view')
          if (once) observer.disconnect()
        } else if (!once) {
          setInView(false)
          el.classList.remove('in-view')
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin, once])

  return { ref, inView }
}

/**
 * Convenience: attach to a wrapper and stagger-reveal all direct children
 * that have a `.reveal` class by adding `.in-view` with index-based delay.
 */
export function useStaggerReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewOptions = {},
) {
  const { threshold = 0.1, rootMargin = '0px 0px -40px 0px', once = true } = options
  const ref = useRef<T>(null)

  useEffect(() => {
    const container = ref.current
    if (!container) return

    const revealEls = Array.from(
      container.querySelectorAll<HTMLElement>(
        '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade, .stat-pop',
      ),
    )

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          revealEls.forEach((el, i) => {
            const delay = i * 80
            setTimeout(() => el.classList.add('in-view'), delay)
          })
          if (once) observer.disconnect()
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(container)
    return () => observer.disconnect()
  }, [threshold, rootMargin, once])

  return ref
}
