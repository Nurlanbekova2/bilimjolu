'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, MessageSquare, X } from 'lucide-react'

type Item = { id: string; title: string; text: string; at: string; href: string }
const SEEN_KEY = 'bj-admin-seen'

function readSeen(): string[] {
  try { const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]'); return Array.isArray(v) ? v : [] } catch { return [] }
}

/** The bell of the admin panel: new applications and absences. What was already seen is remembered in this browser. */
export default function AdminBell() {
  const [items, setItems] = useState<Item[]>([])
  const [seen, setSeen] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const fresh = items.filter(i => !seen.includes(i.id)).length

  const load = useCallback(async () => {
    try {
      const data = await fetch('/api/admin/notifications', { cache: 'no-store' }).then(r => r.json())
      if (data.success) { setSeen(readSeen()); setItems(data.items) }
    } catch { /* tried again in a minute */ }
  }, [])
  useEffect(() => {
    void Promise.resolve().then(load)
    const timer = setInterval(() => { if (!document.hidden) void load() }, 60_000)
    return () => clearInterval(timer)
  }, [load])

  const close = useCallback(() => { setOpen(false); setSeen(readSeen()) }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) close() }
    window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown) }
  }, [open, close])

  function toggle() {
    if (open) return close()
    setOpen(true)
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(items.map(i => i.id))) } catch { /* private mode */ }
  }

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={toggle} aria-expanded={open} aria-label={fresh ? `Уведомления: ${fresh}` : 'Уведомления'}
        className="relative rounded-xl border border-[#EEF0F8] bg-[#F7F8FC] p-2.5 text-slate-500 transition-all hover:border-[#334155]/30 hover:text-[#334155]">
        <Bell className="h-[18px] w-[18px]" />
        {fresh > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white">{fresh}</span>}
      </button>
      {open && (
        <section role="dialog" aria-label="Уведомления" className="fixed inset-x-3 top-[68px] z-50 overflow-hidden rounded-2xl border border-[#E5E8F2] bg-white shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96">
          <header className="flex items-center justify-between border-b border-[#EEF0F8] px-4 py-3">
            <h2 className="text-sm font-black text-[#17172F]">Уведомления</h2>
            <button type="button" onClick={close} aria-label="Закрыть" className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700"><X className="h-4 w-4" /></button>
          </header>
          <div className="max-h-[55vh] divide-y divide-[#F1F3FA] overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-10 text-center text-sm font-semibold text-slate-500">Новых заявок и НБ нет</p>}
            {items.map(i => (
              <Link key={i.id} href={i.href} onClick={close} className={`block px-4 py-3 hover:bg-slate-50 ${seen.includes(i.id) ? '' : 'bg-blue-50'}`}>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-bold text-slate-500">{i.title}</span>
                  <time className="shrink-0 text-xs text-slate-400">{new Date(i.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</time>
                </span>
                <span className="mt-0.5 block text-sm font-semibold text-[#17172F]">{i.text}</span>
              </Link>
            ))}
          </div>
          <Link href="/admin/messages" onClick={close} className="flex items-center justify-center gap-2 border-t border-[#EEF0F8] px-4 py-3 text-sm font-bold text-[#334155] hover:bg-slate-50"><MessageSquare className="h-4 w-4" />Написать сообщение</Link>
        </section>
      )}
    </div>
  )
}
