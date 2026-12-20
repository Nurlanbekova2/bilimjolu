'use client'

import { useEffect, useRef } from 'react'

const TEXT = 'input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]'
const SIGNS = ['5', '+', 'π', '√', 'А', '★', '×', '=', '✓', 'Б']
const LINE_MS = 420 // how long the pencil line stays on the "paper"

/**
 * The mouse is a school pencil (the picture itself is a CSS cursor, so it is as quick
 * and exact as the normal one). It leaves a thin line that fades away, and a click
 * scatters school signs. Nothing is drawn on touch screens or with reduced motion.
 */
export default function CursorEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const signsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current, signs = signsRef.current, pen = canvas?.getContext('2d')
    if (!canvas || !signs || !pen) return
    const allowed = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let line: { x: number; y: number; at: number }[] = []
    let frame = 0

    const resize = () => {
      const scale = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * scale
      canvas.height = window.innerHeight * scale
      pen.setTransform(scale, 0, 0, scale, 0, 0)
      pen.lineCap = 'round'
    }
    const draw = () => {
      const now = performance.now()
      line = line.filter(p => now - p.at < LINE_MS)
      pen.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (let i = 1; i < line.length; i++) {
        const left = 1 - (now - line[i].at) / LINE_MS
        pen.strokeStyle = `rgba(214, 165, 92, ${left})`
        pen.lineWidth = 1 + left * 3
        pen.beginPath()
        pen.moveTo(line[i - 1].x, line[i - 1].y)
        pen.lineTo(line[i].x, line[i].y)
        pen.stroke()
      }
      frame = line.length ? requestAnimationFrame(draw) : 0
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !allowed.matches) return
      const target = event.target instanceof Element ? event.target : null
      // No line over text being typed, and none jumping across an embedded map.
      if (target?.closest(TEXT) || target?.tagName === 'IFRAME') { line = []; return }
      const last = line[line.length - 1]
      const at = performance.now()
      if (last && Math.hypot(event.clientX - last.x, event.clientY - last.y) > 400) line = []
      line.push({ x: event.clientX, y: event.clientY, at })
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const press = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !allowed.matches || signs.childElementCount > 24) return
      if (event.target instanceof Element && event.target.closest(TEXT)) return
      const count = 6, first = Math.floor(Math.random() * SIGNS.length), turn = Math.random() * Math.PI
      for (let i = 0; i < count; i++) {
        const sign = document.createElement('span')
        sign.textContent = SIGNS[(first + i) % SIGNS.length]
        sign.className = i % 2 ? 'cursor-sign cursor-sign-dark' : 'cursor-sign'
        sign.style.left = `${event.clientX}px`
        sign.style.top = `${event.clientY}px`
        signs.append(sign)
        const angle = turn + (i / count) * Math.PI * 2, far = 38 + Math.random() * 22
        const dx = Math.cos(angle) * far, dy = Math.sin(angle) * far
        sign.animate([
          { opacity: 0, transform: 'translate(-50%, -50%) scale(0.3)' },
          { opacity: 1, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${dx / 2}deg) scale(1)`, offset: 0.45 },
          { opacity: 0, transform: `translate(calc(-50% + ${dx * 1.2}px), calc(-50% + ${dy * 1.2 + 26}px)) rotate(${dx}deg) scale(0.8)` },
        ], { duration: 800, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).onfinish = () => sign.remove()
      }
    }
    const leave = () => { line = [] }

    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerdown', press, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      signs.replaceChildren()
      window.removeEventListener('resize', resize)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', press)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div aria-hidden="true" className="cursor-effect">
      <canvas ref={canvasRef} />
      <div ref={signsRef} />
    </div>
  )
}
