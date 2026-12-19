'use client'

import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, ClipboardList, Loader2, MessageSquare } from 'lucide-react'
import { useCabinet } from '../cabinet'

type Status = 'todo' | 'submitted' | 'reviewed' | 'returned'
type Item = { id: string; title: string; description: string | null; dueAt: string | null; subject: string; teacher: string; status: Status; answerText: string; teacherComment: string | null }

const T = {
  ru: {
    title: 'Домашние задания', hint: 'Выполните задание и отметьте его — учитель увидит и проверит.', open: 'Нужно сделать', done: 'Сделанные', all: 'Все',
    empty: 'Здесь пока нет заданий', noClass: 'Администратор ещё не прикрепил вас к классу.', failed: 'Не удалось загрузить задания', retry: 'Повторить',
    due: 'Сдать до', overdue: 'Срок прошёл', answer: 'Ваш ответ (необязательно)', placeholder: 'Напишите ответ или вставьте ссылку на работу', submit: 'Отметить выполненным', update: 'Обновить ответ', comment: 'Комментарий учителя',
    status: { todo: 'Не сделано', submitted: 'На проверке', reviewed: 'Принято', returned: 'На доработку' },
  },
  kg: {
    title: 'Үй тапшырмалары', hint: 'Тапшырманы аткарып, белгилеңиз — мугалим көрүп текшерет.', open: 'Аткаруу керек', done: 'Аткарылган', all: 'Баары',
    empty: 'Бул жерде азырынча тапшырма жок', noClass: 'Администратор сизди класска кошо элек.', failed: 'Тапшырмалар жүктөлгөн жок', retry: 'Кайталоо',
    due: 'Мөөнөтү', overdue: 'Мөөнөтү өттү', answer: 'Жообуңуз (милдеттүү эмес)', placeholder: 'Жооп жазыңыз же ишиңизге шилтеме коюңуз', submit: 'Аткарылды деп белгилөө', update: 'Жоопту жаңыртуу', comment: 'Мугалимдин комментарийи',
    status: { todo: 'Аткарыла элек', submitted: 'Текшерүүдө', reviewed: 'Кабыл алынды', returned: 'Кайра иштетүүгө' },
  },
  en: {
    title: 'Homework', hint: 'Do the task and mark it as done — your teacher will see and check it.', open: 'To do', done: 'Done', all: 'All',
    empty: 'No homework here yet', noClass: 'The administrator has not added you to a class yet.', failed: 'Could not load homework', retry: 'Try again',
    due: 'Due', overdue: 'Overdue', answer: 'Your answer (optional)', placeholder: 'Write your answer or paste a link to your work', submit: 'Mark as done', update: 'Update answer', comment: 'Teacher’s comment',
    status: { todo: 'Not done', submitted: 'Being checked', reviewed: 'Accepted', returned: 'Needs rework' },
  },
}
const COLOR: Record<Status, string> = { todo: '#f59e0b', submitted: '#3b82f6', reviewed: '#10b981', returned: '#ef4444' }
const LOCALE = { ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' }

export default function AssignmentsPage() {
  const { lang, th } = useCabinet()
  const t = T[lang]
  const [items, setItems] = useState<Item[] | null>(null)
  const [noClass, setNoClass] = useState(false)
  const [failed, setFailed] = useState(false)
  const [filter, setFilter] = useState<'open' | 'done' | 'all'>('open')

  const load = useCallback(async () => {
    try {
      const data = await fetch(`/api/student/assignments?lang=${lang}`, { cache: 'no-store' }).then(r => r.json())
      if (!data.success) throw new Error()
      setItems(data.assignments); setNoClass(data.reason === 'no-class'); setFailed(false)
    } catch { setFailed(true); setItems(current => current ?? []) }
  }, [lang])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const isOpen = (i: Item) => i.status === 'todo' || i.status === 'returned'
  const list = (items ?? []).filter(i => filter === 'all' || isOpen(i) === (filter === 'open'))
  const card = { background: th.card, border: `1px solid ${th.cardBorder}` }

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-black" style={{ color: th.text }}>{t.title}</h1>
        <p className="mt-1 text-sm" style={{ color: th.muted }}>{t.hint}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(['open', 'done', 'all'] as const).map(f => (
          <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className="rounded-xl px-4 py-2 text-sm font-bold"
            style={filter === f ? { background: th.accentGrad, color: 'white', border: '1px solid transparent' } : { ...card, color: th.navIdle }}>
            {t[f]}{items && ` · ${items.filter(i => f === 'all' || isOpen(i) === (f === 'open')).length}`}
          </button>
        ))}
      </div>

      {items === null ? <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin" style={{ color: th.muted }} /></div>
        : failed ? (
          <div role="alert" className="rounded-2xl p-8 text-center text-sm font-semibold" style={{ ...card, color: th.text }}>{t.failed}
            <button type="button" onClick={() => void load()} className="ml-3 rounded-lg px-3 py-1.5 font-bold text-white" style={{ background: th.accentGrad }}>{t.retry}</button>
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-2xl px-6 py-14 text-center" style={{ ...card, color: th.muted }}>
            <ClipboardList className="mx-auto mb-3 h-10 w-10 opacity-40" /><p className="text-sm font-semibold">{noClass ? t.noClass : t.empty}</p>
          </div>
        ) : <div className="space-y-3">{list.map(i => <AssignmentCard key={i.id} item={i} onSaved={load} />)}</div>}
    </div>
  )
}

function AssignmentCard({ item, onSaved }: { item: Item; onSaved: () => Promise<void> }) {
  const { lang, th } = useCabinet()
  const t = T[lang]
  const [answer, setAnswer] = useState(item.answerText)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [now] = useState(() => Date.now())
  const late = item.dueAt && new Date(item.dueAt).getTime() < now && (item.status === 'todo' || item.status === 'returned')
  const color = COLOR[item.status]

  async function submit() {
    setSaving(true); setError('')
    try {
      const res = await fetch('/api/dashboard/workspace', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submitAssignment', assignmentId: item.id, answerText: answer }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || t.failed)
      await onSaved()
    } catch (e) { setError(e instanceof Error ? e.message : t.failed) }
    finally { setSaving(false) }
  }

  return (
    <article className="rounded-2xl p-5" style={{ background: th.card, border: `1px solid ${th.cardBorder}` }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-bold" style={{ color: th.muted }}>
        <span className="rounded-lg px-2 py-1" style={{ background: `${color}22`, color }}>{t.status[item.status]}</span>
        <span>{item.subject} · {item.teacher}</span>
        {item.dueAt && <span className="inline-flex items-center gap-1" style={late ? { color: '#ef4444' } : undefined}><CalendarDays className="h-3.5 w-3.5" />{late ? t.overdue : t.due}: {new Date(item.dueAt).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' })}</span>}
      </div>
      <h2 className="mt-2 text-lg font-black" style={{ color: th.text }}>{item.title}</h2>
      {item.description && <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6" style={{ color: th.text }}>{item.description}</p>}
      {item.teacherComment && (
        <p className="mt-3 flex gap-2 rounded-xl p-3 text-sm" style={{ background: th.input, color: th.text }}>
          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0" style={{ color }} /><span><b>{t.comment}:</b> {item.teacherComment}</span>
        </p>
      )}
      {item.status === 'reviewed' ? item.answerText && <p className="mt-3 whitespace-pre-wrap break-words text-sm" style={{ color: th.muted }}>{item.answerText}</p> : (
        <div className="mt-4">
          <label className="block text-xs font-bold" style={{ color: th.muted }}>{t.answer}
            <textarea rows={3} maxLength={10000} value={answer} onChange={e => setAnswer(e.target.value)} placeholder={t.placeholder}
              className="mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none" style={{ background: th.input, border: `1px solid ${th.inputBorder}`, color: th.text }} />
          </label>
          {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-500">{error}</p>}
          <button type="button" onClick={() => void submit()} disabled={saving || (item.status === 'submitted' && answer === item.answerText)}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50 sm:w-auto">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}{item.status === 'submitted' ? t.update : t.submit}
          </button>
        </div>
      )}
    </article>
  )
}
