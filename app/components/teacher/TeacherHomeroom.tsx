'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronDown, GraduationCap } from 'lucide-react'
import AwardPoints from './AwardPoints'
import { Badge, Card, Empty, ErrorBox, PageHeader, Segmented, Spinner, gradeTone } from './ui'
import { TEACHER_T, formatDate, type Lang } from './i18n'

type Pupil = {
  id: string; name: string; xp: number; average: number | null; absent: number; excused: number; late: number
  subjects: { id: string; name: string; grades: string[]; final: string | null; average: number | null }[]
  missed: { date: string; subject: string; status: string }[]
}
type HomeroomClass = { id: string; name: string; academicYear: string; term: string | null; students: Pupil[] }

const T = {
  ru: { hint: 'Оценки, пропуски, баллы и успеваемость вашего класса по всем предметам.', none: 'Вы пока не назначены классным руководителем. Это делает администратор в разделе «Классы».', students: 'Учеников', average: 'Средний балл', absences: 'Пропусков (НБ)', points: 'Баллы', avg: 'Средний', nb: 'НБ', excused: 'Уваж.', late: 'Опозданий', grades: 'Оценки за четверть', missed: 'Пропуски', noGrades: 'Оценок пока нет', noMissed: 'Пропусков нет', status: { absent: 'НБ', excused: 'Уваж. причина', late: 'Опоздание' } },
  kg: { hint: 'Классыңыздын бардык предметтер боюнча баалары, калтыруулары, баллдары жана жетишүүсү.', none: 'Сиз азырынча класс жетекчи болуп дайындала элексиз. Муну администратор «Классы» бөлүмүндө жасайт.', students: 'Окуучулар', average: 'Орточо балл', absences: 'Калтыруулар (НБ)', points: 'Баллдар', avg: 'Орточо', nb: 'НБ', excused: 'Себептүү', late: 'Кечигүү', grades: 'Чейректеги баалар', missed: 'Калтыруулар', noGrades: 'Азырынча баа жок', noMissed: 'Калтыруу жок', status: { absent: 'НБ', excused: 'Себептүү', late: 'Кечигүү' } },
  en: { hint: 'Grades, absences, points and progress of your class in every subject.', none: 'You are not a homeroom teacher yet. The administrator assigns this in “Classes”.', students: 'Students', average: 'Average grade', absences: 'Absences', points: 'Points', avg: 'Average', nb: 'Absent', excused: 'Excused', late: 'Late', grades: 'Grades this term', missed: 'Absences', noGrades: 'No grades yet', noMissed: 'No absences', status: { absent: 'Absent', excused: 'Excused', late: 'Late' } },
}

export default function TeacherHomeroom({ lang }: { lang: Lang }) {
  const base = TEACHER_T[lang]
  const t = T[lang]
  const [classes, setClasses] = useState<HomeroomClass[] | null>(null)
  const [classId, setClassId] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/teacher/homeroom?lang=${lang}`, { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || base.loadFailed)
      setClasses(data.classes); setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : base.loadFailed)
      setClasses(current => current ?? [])
    }
  }, [lang, base.loadFailed])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  if (classes === null) return <Spinner label={base.loading} />
  const active = classes.find(c => c.id === classId) ?? classes[0]
  const averages = active?.students.flatMap(s => s.average === null ? [] : [s.average]) ?? []
  const tiles = active ? [
    { label: t.students, value: String(active.students.length) },
    { label: t.average, value: averages.length ? (averages.reduce((a, b) => a + b, 0) / averages.length).toFixed(2) : '—' },
    { label: t.absences, value: String(active.students.reduce((a, s) => a + s.absent, 0)) },
  ] : []

  function setXp(id: string, xp: number) {
    setClasses(list => list?.map(c => ({ ...c, students: c.students.map(s => s.id === id ? { ...s, xp } : s) })) ?? null)
  }

  return (
    <div>
      <PageHeader icon={GraduationCap} title={base.homeroomClass} hint={t.hint}
        action={classes.length > 1 && active ? <Segmented value={active.id} onChange={setClassId} options={classes.map(c => ({ value: c.id, label: c.name }))} /> : undefined} />
      {error && <ErrorBox message={error} onRetry={() => void load()} retryLabel={base.retry} />}
      {!active ? !error && <Card><Empty icon={GraduationCap} text={t.none} /></Card> : (
        <>
          <p className="mb-3 text-sm font-bold text-bj-muted">{active.name} · {active.academicYear}{active.term ? ` · ${active.term}` : ''}</p>
          <div className="mb-5 grid grid-cols-3 gap-3">
            {tiles.map(tile => (
              <Card key={tile.label} className="p-4 sm:p-5">
                <div className="text-2xl font-black tabular-nums text-bj-ink sm:text-3xl">{tile.value}</div>
                <div className="mt-0.5 text-xs font-bold text-bj-muted">{tile.label}</div>
              </Card>
            ))}
          </div>
          <Card className="overflow-hidden">
            {active.students.length === 0 ? <Empty icon={GraduationCap} text={base.noStudents} /> : (
              <ol className="divide-y divide-bj-line">
                {active.students.map((s, i) => {
                  const isOpen = open === s.id
                  return (
                    <li key={s.id}>
                      <button type="button" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-bj-surface-2 sm:px-5">
                        <span className="w-5 shrink-0 text-right text-xs font-bold text-bj-muted">{i + 1}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold text-bj-ink">{s.name}</span>
                          <span className="mt-1.5 flex flex-wrap gap-1.5">
                            <Badge tone={s.average === null ? 'neutral' : gradeTone(String(Math.round(s.average)))}>{t.avg}: {s.average?.toFixed(2) ?? '—'}</Badge>
                            <Badge tone={s.absent ? 'bad' : 'neutral'}>{t.nb}: {s.absent}</Badge>
                            {s.late > 0 && <Badge tone="warn">{t.late}: {s.late}</Badge>}
                            <Badge tone="brass">{s.xp} XP</Badge>
                          </span>
                        </span>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-bj-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="space-y-5 border-t border-bj-line bg-bj-surface-2/60 px-4 py-4 sm:px-5">
                          <div>
                            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-bj-muted">{t.grades}</h3>
                            {s.subjects.length === 0 ? <p className="text-sm text-bj-muted">{t.noGrades}</p> : (
                              <ul className="space-y-2">
                                {s.subjects.map(sub => (
                                  <li key={sub.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                    <span className="min-w-36 text-sm font-semibold text-bj-ink">{sub.name}</span>
                                    <span className="flex flex-wrap gap-1">{sub.grades.map((g, n) => <Badge key={n} tone={gradeTone(g)}>{g}</Badge>)}</span>
                                    {sub.average !== null && <span className="text-xs font-bold text-bj-muted">{t.avg}: {sub.average.toFixed(2)}</span>}
                                    {sub.final && <span className="inline-flex items-center gap-1 text-xs font-bold text-bj-muted">{base.gtTerm}: <Badge tone={gradeTone(sub.final)}>{sub.final}</Badge></span>}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <div>
                            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-bj-muted">{t.missed}</h3>
                            {s.missed.length === 0 ? <p className="text-sm text-bj-muted">{t.noMissed}</p> : (
                              <ul className="space-y-1.5">
                                {s.missed.map((m, n) => (
                                  <li key={n} className="flex flex-wrap items-center gap-2 text-sm text-bj-ink-2">
                                    <Badge tone={m.status === 'absent' ? 'bad' : m.status === 'late' ? 'warn' : 'neutral'}>{t.status[m.status as keyof typeof t.status] ?? m.status}</Badge>
                                    {formatDate(m.date, lang)} · {m.subject}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <AwardPoints studentId={s.id} studentName={s.name} lang={lang} onAwarded={xp => setXp(s.id, xp)} />
                        </div>
                      )}
                    </li>
                  )
                })}
              </ol>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
