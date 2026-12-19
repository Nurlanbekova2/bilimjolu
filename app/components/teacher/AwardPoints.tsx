'use client'

import { useState } from 'react'
import { Award, X } from 'lucide-react'
import { Button, inputCls } from './ui'
import { TEACHER_T, type Lang } from './i18n'

const T = {
  ru: { give: 'Баллы', title: 'Начислить баллы', reasons: ['Активность на уроке', 'Старание', 'Выполнение заданий'], own: 'Своя причина', amount: 'Сколько баллов', submit: 'Начислить', done: 'Начислено' },
  kg: { give: 'Балл', title: 'Балл кошуу', reasons: ['Сабактагы активдүүлүк', 'Аракетчилдик', 'Тапшырмаларды аткаруу'], own: 'Башка себеп', amount: 'Канча балл', submit: 'Кошуу', done: 'Кошулду' },
  en: { give: 'Points', title: 'Give points', reasons: ['Activity in class', 'Effort', 'Completed work'], own: 'Other reason', amount: 'How many points', submit: 'Give', done: 'Added' },
}
const AMOUNTS = [5, 10, 15, 20]

/** "+ Points" button that opens a small form under the student's name. */
export default function AwardPoints({ studentId, studentName, lang, onAwarded }: { studentId: string; studentName: string; lang: Lang; onAwarded?: (xp: number) => void }) {
  const t = T[lang]
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState(5)
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  async function submit() {
    setSaving(true); setError('')
    try {
      const res = await fetch('/api/teacher/points', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, amount, reason: reason.trim() || t.reasons[0] }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || TEACHER_T[lang].loadFailed)
      onAwarded?.(data.xp)
      setOpen(false); setReason('')
      setDone(`${t.done}: +${amount}`)
      window.setTimeout(() => setDone(''), 3000)
    } catch (e) {
      setError(e instanceof Error ? e.message : TEACHER_T[lang].network)
    } finally { setSaving(false) }
  }

  if (!open) {
    return done
      ? <span role="status" className="text-xs font-bold text-bj-good">{done}</span>
      : (
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.title}: ${studentName}`}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-bj-line bg-bj-surface-2 px-3 text-xs font-bold text-bj-brass transition hover:border-bj-brass">
          <Award className="h-4 w-4" />{t.give}
        </button>
      )
  }

  return (
    <div className="w-full basis-full rounded-xl border border-bj-line bg-bj-surface-2 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-sm font-black text-bj-ink">{t.title}: {studentName}</span>
        <button type="button" onClick={() => setOpen(false)} aria-label={TEACHER_T[lang].close} className="rounded-lg p-1 text-bj-muted hover:text-bj-ink"><X className="h-4 w-4" /></button>
      </div>
      <div role="group" aria-label={t.amount} className="flex flex-wrap gap-2">
        {AMOUNTS.map(n => (
          <button key={n} type="button" onClick={() => setAmount(n)} aria-pressed={amount === n}
            className={`h-10 min-w-12 rounded-xl border px-3 text-sm font-black ${amount === n ? 'bj-active border-transparent bg-bj-navy text-white' : 'border-bj-line bg-bj-surface text-bj-ink'}`}>+{n}</button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {t.reasons.map(r => {
          const on = (reason || t.reasons[0]) === r
          return <button key={r} type="button" onClick={() => setReason(r)} aria-pressed={on} className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${on ? 'border-bj-brass bg-bj-brass-soft text-bj-brass' : 'border-bj-line bg-bj-surface text-bj-ink-2'}`}>{r}</button>
        })}
      </div>
      <input value={t.reasons.includes(reason) ? '' : reason} maxLength={300} onChange={e => setReason(e.target.value)} placeholder={t.own} aria-label={t.own} className={`${inputCls} mt-3`} />
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-bj-bad">{error}</p>}
      <Button loading={saving} icon={Award} onClick={() => void submit()} className="mt-3">{t.submit} +{amount}</Button>
    </div>
  )
}
