'use client'

import { useEffect, useRef } from 'react'

const INTERACTIVE = 'a[href], button:not(:disabled), select, summary, label[for], [role="button"], [role="radio"], input[type="checkbox"], input[type="radio"]'
const TEXT = 'input, textarea, [contenteditable="true"]'

/**
 * A gold ring that follows the mouse, grows over links and buttons, and sends out
 * a ripple on click. The normal cursor stays visible. Nothing runs on touch screens
 * or when the visitor asked for less motion, and the animation stops when the mouse does.
 */
export default function CursorEffect() {
  const ringRef = useRef<HTMLDivElement>(null)
  const rippleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ring = ringRef.current, ripple = rippleRef.current
    const allowed = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!ring || !ripple) return
    let x = 0, y = 0, atX = 0, atY = 0, frame = 0, visible = false

    const draw = () => {
      atX += (x - atX) * 0.2
      atY += (y - atY) * 0.2
      ring.style.transform = `translate3d(${atX}px, ${atY}px, 0)`
      frame = Math.hypot(x - atX, y - atY) > 0.1 ? requestAnimationFrame(draw) : 0
    }
    const show = (on: boolean) => { visible = on; ring.dataset.visible = String(on) }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !allowed.matches) { if (visible) show(false); return }
      x = event.clientX; y = event.clientY
      const target = event.target instanceof Element ? event.target : null
      // Over a text field the ring would hide the caret; over an embedded map the mouse cannot be followed.
      const hidden = !!target?.closest(TEXT) && !target.closest(INTERACTIVE) || target?.tagName === 'IFRAME'
      if (hidden) { show(false); return }
      if (!visible) { atX = x; atY = y; show(true) }
      ring.dataset.active = String(!!target?.closest(INTERACTIVE))
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const press = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !allowed.matches) return
      ripple.style.left = `${event.clientX}px`
      ripple.style.top = `${event.clientY}px`
      ripple.getAnimations().forEach(animation => animation.cancel())
      ripple.animate(
        [{ opacity: 0.7, transform: 'translate(-50%, -50%) scale(0.2)' }, { opacity: 0, transform: 'translate(-50%, -50%) scale(1)' }],
        { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
    }
    const leave = () => show(false)

    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', move, { passive: true })
    document.addEventListener('pointerdown', press, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', move)
      document.removeEventListener('pointerdown', press)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div aria-hidden="true">
      <div ref={ringRef} className="cursor-ring" data-visible="false" data-active="false"><span /></div>
      <div ref={rippleRef} className="cursor-ripple" />
    </div>
  )
}
