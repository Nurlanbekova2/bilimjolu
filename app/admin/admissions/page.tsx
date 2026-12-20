'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, ChevronDown, Copy, ExternalLink, Loader2, Mail, Phone, RefreshCw, UserPlus, X } from 'lucide-react'

type Status = 'new' | 'reviewing' | 'interview' | 'approved' | 'rejected'
interface Application {
  id: string; studentName: string; gender: string | null; grade: string; birthYear: string; email: string; parentPhone: string
  status: Status; studentCode: string | null; createdAt: string; class: { id: string; name: string } | null
}
interface ClassOption { id: string; name: string }

const STATUS_STYLE: Record<Status, { label: string; bg: string; color: string }> = {
  new:       { label: 'Новая',           bg: '#EFF6FF', color: '#2563eb' },
  reviewing: { label: 'На рассмотрении', bg: '#FFFBEB', color: '#b45309' },
  interview: { label: 'Собеседование',   bg: '#F1F5F9', color: '#334155' },
  approved:  { label: 'Принят',          bg: '#ECFDF5', color: '#15803d' },
  rejected:  { label: 'Отклонён',        bg: '#FEF2F2', color: '#dc2626' },
}
const FILTERS: [Status | '', string][] = [['', 'Все'], ['new', 'Новые'], ['reviewing', 'На рассмотрении'], ['interview', 'Собеседование'], ['approved', 'Принятые'], ['rejected', 'Отклонённые']]
const FORM_PATH = '/register/student'
const sameClass = (a: string, b: string) => a.replace(/\s/g, '').toUpperCase() === b.replace(/\s/g, '').toUpperCase()

export default function AdmissionsPage() {
  const [apps, setApps] = useState<Application[] | null>(null)
  const [classes, setClasses] = useState<ClassOption[]>([])
  const [filter, setFilter] = useState<Status | ''>('')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [chosen, setChosen] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await fetch('/api/admin/admissions', { cache: 'no-store' }).then(r => r.json())
      if (!data.success) throw new Error(data.message)
      setApps(data.applications); setError('')
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Не удалось загрузить заявки')
      setApps(current => current ?? [])
    }
  }, [])
  useEffect(() => {
    void Promise.resolve().then(load)
    fetch('/api/admin/classes').then(r => r.json()).then(d => setClasses(d.classes ?? [])).catch(() => {})
  }, [load])

  const classFor = (a: Application) => chosen[a.id] ?? classes.find(c => sameClass(c.name, a.grade))?.id ?? ''

  async function update(a: Application, status: Status) {
    if (status === 'rejected' && !confirm(`Отклонить заявку: ${a.studentName}?`)) return
    setUpdating(a.id); setError(''); setNotice('')
    try {
      const res = await fetch('/api/admin/admissions', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: a.id, status, ...(status === 'approved' ? { classId: classFor(a) } : {}) }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message)
      if (data.studentCode) setNotice(`${a.studentName}: ученик принят, код ${data.studentCode}. Кабинет откроется, когда ученик войдёт через Google.`)
      await load()
    } catch (e) { setError(e instanceof Error && e.message ? e.message : 'Нет соединения с сервером') }
    finally { setUpdating(null) }
  }

  async function copyLink() {
    const link = window.location.origin + FORM_PATH
    try { await navigator.clipboard.writeText(link); setNotice('Ссылка на анкету скопирована. Отправьте её ученику или родителям.') }
    catch { window.prompt('Ссылка на анкету', link) }
  }

  const count = (s: Status) => (apps ?? []).filter(a => a.status === s).length
  const list = (apps ?? []).filter(a => !filter || a.status === filter)
  const btn = 'inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors disabled:opacity-60'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Приём учеников</h1>
          <p className="mt-0.5 text-sm text-slate-500">Заявок: <span className="font-semibold text-slate-600">{apps?.length ?? '…'}</span></p>
        </div>
        <button onClick={() => void load()} className="flex items-center gap-2 rounded-xl border border-[#EEF0F8] bg-white px-4 py-2 text-sm font-semibold text-slate-500 transition-all hover:border-[#334155]/30 hover:text-[#334155]">
          <RefreshCw className="h-4 w-4" /> Обновить
        </button>
      </div>

      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
        <h2 className="text-sm font-black text-[#17172F]">Где заполняют заявку</h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">На главной странице сайта нужно выбрать роль «Ученик» и заполнить анкету. Ещё можно отправить ученику или родителям прямую ссылку. Заполненная анкета сразу появится здесь.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => void copyLink()} className={`${btn} bg-[#334155] text-white hover:bg-[#1e293b]`}><Copy className="h-3.5 w-3.5" />Скопировать ссылку</button>
          <a href={FORM_PATH} target="_blank" rel="noopener noreferrer" className={`${btn} border border-[#DDE3F0] bg-white text-[#334155] hover:bg-slate-50`}><ExternalLink className="h-3.5 w-3.5" />Открыть анкету</a>
        </div>
      </section>

      {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</div>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Всего заявок', value: apps?.length ?? 0, color: '#334155', bg: '#F1F5F9' },
          { label: 'Новых', value: count('new'), color: '#3b82f6', bg: '#EFF6FF' },
          { label: 'Принято', value: count('approved'), color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Отклонено', value: count('rejected'), color: '#ef4444', bg: '#FEF2F2' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="rounded-2xl border border-[#EEF0F8] bg-white p-4 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: bg }}><UserPlus className="h-4 w-4" style={{ color }} /></div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="mt-0.5 text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)} aria-pressed={filter === v}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${filter === v ? 'bg-[#334155] text-white' : 'border border-[#EEF0F8] bg-white text-slate-500 hover:border-[#334155]/30'}`}>{l}</button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#EEF0F8] bg-white shadow-sm">
        {apps === null && <div className="flex items-center justify-center gap-3 py-16 text-slate-400"><Loader2 className="h-5 w-5 animate-spin" /><span className="text-sm">Загрузка...</span></div>}
        {apps !== null && list.length === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center text-slate-500">
            <UserPlus className="mb-3 h-10 w-10 opacity-30" />
            <div className="text-sm font-semibold">{filter ? 'В этом разделе заявок нет' : 'Заявок пока нет'}</div>
          </div>
        )}
        {list.map(a => {
          const st = STATUS_STYLE[a.status], open = expanded === a.id, busy = updating === a.id
          return (
            <div key={a.id} className="border-b border-[#F1F3FA] last:border-0">
              <button type="button" onClick={() => setExpanded(open ? null : a.id)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-[#F9F9FF] sm:px-6">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-[#17172F]">{a.studentName}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{a.grade ? `${a.grade} класс · ` : ''}{new Date(a.createdAt).toLocaleDateString('ru-RU')}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="rounded-lg px-2.5 py-1 text-xs font-semibold" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                </span>
              </button>
              {open && (
                <div className="border-t border-[#EEF0F8] bg-[#FAFAFE] px-4 py-4 sm:px-6">
                  <dl className="grid gap-x-6 gap-y-2 text-sm text-slate-700 sm:grid-cols-2">
                    <div><dt className="inline text-slate-500">Класс в анкете: </dt><dd className="inline font-semibold">{a.grade || 'не указан'}</dd></div>
                    <div><dt className="inline text-slate-500">Год рождения: </dt><dd className="inline font-semibold">{a.birthYear || 'не указан'}</dd></div>
                    <div><dt className="inline text-slate-500">Пол: </dt><dd className="inline font-semibold">{a.gender === 'male' ? 'мальчик' : a.gender === 'female' ? 'девочка' : 'не указан'}</dd></div>
                    <div className="flex min-w-0 items-center gap-1.5"><dt><Mail className="h-4 w-4 text-slate-400" aria-label="Email" /></dt><dd className="truncate font-semibold">{a.email || 'не указан'}</dd></div>
                    <div className="flex items-center gap-1.5"><dt><Phone className="h-4 w-4 text-slate-400" aria-label="Телефон родителя" /></dt><dd className="font-semibold">{a.parentPhone ? <a href={`tel:${a.parentPhone.replace(/[^\d+]/g, '')}`} className="text-blue-600 hover:underline">{a.parentPhone}</a> : 'телефон не указан'}</dd></div>
                  </dl>
                  {a.status === 'approved' ? (
                    <p className="mt-4 text-sm font-semibold text-emerald-700">Код {a.studentCode} · {a.class ? `класс ${a.class.name}` : 'класс не выбран'} · <Link href="/admin/students" className="underline">Открыть «Ученики»</Link></p>
                  ) : (
                    <div className="mt-4 flex flex-wrap items-end gap-2">
                      <label className="text-xs font-bold text-slate-500">Принять в класс
                        <select value={classFor(a)} onChange={e => setChosen(c => ({ ...c, [a.id]: e.target.value }))} className="mt-1 block rounded-xl border border-[#DDE3F0] bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                          <option value="">Выбрать позже</option>
                          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </label>
                      <button onClick={() => void update(a, 'approved')} disabled={busy} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}Принять</button>
                      {a.status !== 'reviewing' && <button onClick={() => void update(a, 'reviewing')} disabled={busy} className={`${btn} bg-amber-50 text-amber-700 hover:bg-amber-100`}>{a.status === 'rejected' ? 'Вернуть на рассмотрение' : 'На рассмотрение'}</button>}
                      {(a.status === 'new' || a.status === 'reviewing') && <button onClick={() => void update(a, 'interview')} disabled={busy} className={`${btn} bg-slate-100 text-slate-700 hover:bg-slate-200`}>Собеседование</button>}
                      {a.status !== 'rejected' && <button onClick={() => void update(a, 'rejected')} disabled={busy} className={`${btn} bg-red-50 text-red-600 hover:bg-red-100`}><X className="h-3.5 w-3.5" />Отклонить</button>}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
