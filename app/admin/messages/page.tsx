'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { Loader2, MessageSquare, Send } from 'lucide-react'

type Sent = { id: string; sentAt: string; title: string; content: string; to: string; count: number }
type Data = { sent: Sent[]; classes: { id: string; name: string }[]; students: { id: string; name: string }[]; teachers: { id: string; name: string; hasAccount: boolean }[] }

const inputCls = 'mt-1.5 w-full rounded-xl border border-[#E5E8F2] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-[#334155]/50'

export default function MessagesPage() {
  const [data, setData] = useState<Data | null>(null)
  const [form, setForm] = useState({ to: 'students', title: '', content: '' })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const d = await fetch('/api/admin/messages', { cache: 'no-store' }).then(r => r.json())
      if (!d.success) throw new Error(d.message)
      setData(d)
    } catch (e) { setError(e instanceof Error && e.message ? e.message : 'Не удалось загрузить сообщения') }
  }, [])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    setSending(true); setError(''); setNotice('')
    try {
      const res = await fetch('/api/admin/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const d = await res.json()
      if (!res.ok || !d.success) throw new Error(d.message)
      setNotice(`Отправлено. Получателей: ${d.sent}.${d.missed ? ` Ещё ${d.missed} не получат: они ни разу не входили на сайт.` : ''}`)
      setForm(f => ({ ...f, title: '', content: '' }))
      await load()
    } catch (err) { setError(err instanceof Error && err.message ? err.message : 'Нет соединения с сервером') }
    finally { setSending(false) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Сообщения</h1>
        <p className="mt-0.5 text-sm text-slate-500">Сообщение придёт в кабинет ученика или учителя — под значок колокольчика.</p>
      </div>
      {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</div>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <form onSubmit={send} className="h-fit space-y-4 rounded-2xl border border-[#EEF0F8] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-black text-[#17172F]">Новое сообщение</h2>
          <label className="block text-xs font-bold text-slate-500">Кому
            <select value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))} className={inputCls}>
              <option value="students">Все ученики</option>
              <option value="teachers">Все учителя</option>
              <optgroup label="Класс">{data?.classes.map(c => <option key={c.id} value={`class:${c.id}`}>Класс {c.name}</option>)}</optgroup>
              <optgroup label="Учитель">{data?.teachers.map(t => <option key={t.id} value={`teacher:${t.id}`} disabled={!t.hasAccount}>{t.name}{t.hasAccount ? '' : ' (ещё не входил на сайт)'}</option>)}</optgroup>
              <optgroup label="Ученик">{data?.students.map(s => <option key={s.id} value={`student:${s.id}`}>{s.name}</option>)}</optgroup>
            </select>
          </label>
          <label className="block text-xs font-bold text-slate-500">Тема
            <input required maxLength={200} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} />
          </label>
          <label className="block text-xs font-bold text-slate-500">Текст
            <textarea required rows={5} maxLength={3000} value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} className={inputCls} />
          </label>
          <button type="submit" disabled={sending || !data || !form.title.trim() || !form.content.trim()} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#334155] px-4 py-3 text-sm font-bold text-white hover:bg-[#1e293b] disabled:opacity-50">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Отправить
          </button>
        </form>

        <section className="h-fit overflow-hidden rounded-2xl border border-[#EEF0F8] bg-white shadow-sm">
          <h2 className="border-b border-[#EEF0F8] px-5 py-4 text-sm font-black text-[#17172F]">Отправленные</h2>
          {!data ? !error && <div className="flex justify-center py-14 text-slate-400"><Loader2 className="h-5 w-5 animate-spin" /></div>
            : data.sent.length === 0 ? (
              <div className="py-14 text-center text-slate-500"><MessageSquare className="mx-auto mb-3 h-10 w-10 opacity-30" /><p className="text-sm font-semibold">Вы ещё ничего не отправляли</p></div>
            ) : data.sent.map(m => (
              <article key={m.id} className="border-b border-[#F1F3FA] px-5 py-4 last:border-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="break-words text-sm font-bold text-[#17172F]">{m.title}</h3>
                  <time className="text-xs text-slate-500">{new Date(m.sentAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-slate-500">{m.to} · получателей: {m.count}</p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{m.content}</p>
              </article>
            ))}
        </section>
      </div>
    </div>
  )
}
