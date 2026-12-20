'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Bell, X } from 'lucide-react'
import { formatDate, type Lang } from './i18n'

type Message = { id: string; title: string; message: string; isRead: boolean; createdAt: string }
const T = {
  ru: { title: 'Сообщения', from: 'От администрации', empty: 'Сообщений пока нет', close: 'Закрыть' },
  kg: { title: 'Билдирүүлөр', from: 'Администрациядан', empty: 'Азырынча билдирүү жок', close: 'Жабуу' },
  en: { title: 'Messages', from: 'From the administration', empty: 'No messages yet', close: 'Close' },
}

export default function TeacherMessages({ lang }: { lang: Lang }) {
  const t = T[lang]
  const [messages, setMessages] = useState<Message[]>([])
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const unread = messages.filter(m => !m.isRead).length

  const load = useCallback(async () => {
    try {
      const data = await fetch('/api/teacher/messages', { cache: 'no-store' }).then(r => r.json())
      if (data.success) setMessages(data.messages)
    } catch { /* tried again in a minute */ }
  }, [])
  useEffect(() => {
    void Promise.resolve().then(load)
    const timer = setInterval(() => { if (!document.hidden) void load() }, 60_000)
    return () => clearInterval(timer)
  }, [load])

  // Read once seen: the marks stay until the list is closed.
  const close = useCallback(() => { setOpen(false); setMessages(list => list.map(m => ({ ...m, isRead: true }))) }, [])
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
    if (unread) void fetch('/api/teacher/messages', { method: 'PATCH' }).catch(() => {})
  }

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={toggle} aria-expanded={open} aria-label={unread ? `${t.title}: ${unread}` : t.title} title={t.title} className="relative rounded-xl border border-bj-line bg-bj-surface p-2.5 text-bj-ink-2 hover:text-bj-ink">
        <Bell className="h-4 w-4" />
        {unread > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-[#fff]">{unread}</span>}
      </button>
      {open && (
        <section role="dialog" aria-label={t.title} className="fixed inset-x-3 top-[68px] z-50 overflow-hidden rounded-2xl border border-bj-line bg-bj-surface shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96">
          <header className="flex items-center justify-between border-b border-bj-line px-4 py-3">
            <div><h2 className="text-sm font-black text-bj-ink">{t.title}</h2><p className="text-xs text-bj-muted">{t.from}</p></div>
            <button type="button" onClick={close} aria-label={t.close} className="rounded-lg p-1.5 text-bj-muted hover:text-bj-ink"><X className="h-4 w-4" /></button>
          </header>
          <div className="max-h-[60vh] divide-y divide-bj-line overflow-y-auto">
            {messages.length === 0 && <p className="px-4 py-10 text-center text-sm font-semibold text-bj-muted">{t.empty}</p>}
            {messages.map(m => (
              <article key={m.id} className={`px-4 py-3 ${m.isRead ? '' : 'bg-bj-brass-soft'}`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="break-words text-sm font-bold text-bj-ink">{m.title}</h3>
                  <time className="shrink-0 text-xs text-bj-muted">{formatDate(m.createdAt, lang, { day: 'numeric', month: 'short' })}</time>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-bj-ink-2">{m.message}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
