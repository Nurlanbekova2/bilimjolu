'use client'

import { useCallback, useEffect, useState } from 'react'
import { CalendarClock, MapPin } from 'lucide-react'
import { Card, Empty, ErrorBox, PageHeader, Spinner } from './ui'
import { TEACHER_T, type Lang } from './i18n'

type Lesson = { id: string; dayOfWeek: number; slotNumber: number; startTime: string; endTime: string; className: string; subject: string; room: string | null }

export default function TeacherSchedule({ lang }: { lang: Lang }) {
  const t = TEACHER_T[lang]
  const [lessons, setLessons] = useState<Lesson[] | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/teacher/schedule?lang=${lang}`, { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || t.loadFailed)
      setLessons(data.lessons)
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : t.loadFailed)
      setLessons(current => current ?? [])
    }
  }, [lang, t.loadFailed])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  if (lessons === null) return <Spinner label={t.loading} />

  // JS: 0 = Sunday … 6 = Saturday; schedule: 1 = Monday … 7 = Sunday
  const today = ((new Date().getDay() + 6) % 7) + 1
  const lastDay = Math.max(6, ...lessons.map(l => l.dayOfWeek))
  const days = Array.from({ length: lastDay }, (_, i) => i + 1)

  return (
    <div>
      <PageHeader icon={CalendarClock} title={t.schedule} hint={t.scheduleHint} />
      {error && <ErrorBox message={error} onRetry={() => void load()} retryLabel={t.retry} />}
      {lessons.length === 0 ? <Card><Empty icon={CalendarClock} text={t.noSchedule} /></Card> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {days.map(day => {
            const list = lessons.filter(l => l.dayOfWeek === day)
            const isToday = day === today
            return (
              <Card key={day} className={`overflow-hidden ${isToday ? 'ring-2 ring-bj-brass' : ''}`}>
                <div className={`flex items-center justify-between px-5 py-3 ${isToday ? 'bg-bj-navy text-white' : 'border-b border-bj-line'}`}>
                  <h2 className="font-black">{t.days[day - 1]}</h2>
                  {isToday && <span className="rounded-lg bg-white/15 px-2 py-0.5 text-[11px] font-bold">{t.todayIs}</span>}
                </div>
                {list.length === 0 ? <p className="px-5 py-6 text-sm text-bj-muted">{t.noLessons}</p> : (
                  <ul className="divide-y divide-bj-line">
                    {list.map(l => (
                      <li key={l.id} className="flex gap-4 px-5 py-3">
                        <div className="w-14 shrink-0 text-right">
                          <div className="text-sm font-black text-bj-ink">{l.startTime}</div>
                          <div className="text-xs text-bj-muted">{l.endTime}</div>
                        </div>
                        <div className="min-w-0 border-l-2 border-bj-brass/50 pl-3">
                          <div className="font-bold text-bj-ink">{l.subject}</div>
                          <div className="flex flex-wrap items-center gap-x-3 text-xs font-semibold text-bj-muted">
                            <span>{l.className}</span>
                            {l.room && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{t.room} {l.room}</span>}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
