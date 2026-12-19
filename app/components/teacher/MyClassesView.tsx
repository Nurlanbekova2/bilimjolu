'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { BookOpen, Search, Star, Users } from 'lucide-react'
import AwardPoints from './AwardPoints'
import { Badge, Card, CardTitle, Empty, ErrorBox, PageHeader, Spinner, inputCls } from './ui'
import { TEACHER_T, type Lang } from './i18n'

type ClassInfo = {
  id: string; name: string; gradeLevel: number; academicYear: string; isHomeroom: boolean; homeroomTeacher: string | null
  mySubjects: string[]
  subjects: { id: string; name: string; teacherName: string; isMine: boolean }[]
  students: { id: string; name: string; studentCode: string | null }[]
}

export default function MyClassesView({ lang }: { lang: Lang }) {
  const t = TEACHER_T[lang]
  const [classes, setClasses] = useState<ClassInfo[] | null>(null)
  const [activeId, setActiveId] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/teacher/my-classes?lang=${lang}`, { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || t.loadFailed)
      const list = data.classes as ClassInfo[]
      setClasses(list)
      setActiveId(current => list.some(c => c.id === current) ? current : (list.find(c => c.isHomeroom) ?? list[0])?.id ?? '')
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : t.loadFailed)
      setClasses(current => current ?? [])
    }
  }, [lang, t.loadFailed])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const active = classes?.find(c => c.id === activeId)
  const students = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = active?.students ?? []
    return q ? list.filter(s => s.name.toLowerCase().includes(q) || (s.studentCode ?? '').toLowerCase().includes(q)) : list
  }, [active, query])

  if (classes === null) return <Spinner label={t.loading} />

  return (
    <div>
      <PageHeader icon={Users} title={t.classes} />
      {error && <ErrorBox message={error} onRetry={() => void load()} retryLabel={t.retry} />}
      {classes.length === 0 ? <Card><Empty icon={BookOpen} text={t.noClassesYet} /></Card> : (
        <>
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {classes.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => { setActiveId(c.id); setQuery('') }}
                aria-pressed={c.id === activeId}
                className={`flex min-w-[150px] shrink-0 flex-col items-start rounded-2xl border px-4 py-3 text-left transition ${c.id === activeId ? 'bj-active border-bj-navy bg-bj-navy text-white shadow-md' : 'border-bj-line bg-bj-surface text-bj-ink hover:border-bj-brass/60'}`}
              >
                <span className="flex items-center gap-1.5 text-lg font-black">{c.name}{c.isHomeroom && <Star className="h-4 w-4 fill-current text-[#D4B78E]" />}</span>
                <span className={`text-xs font-semibold ${c.id === activeId ? 'opacity-70' : 'text-bj-muted'}`}>{c.students.length} {t.students}</span>
              </button>
            ))}
          </div>

          {active && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
              <Card className="overflow-hidden">
                <CardTitle aside={
                  <label className="relative w-full sm:w-60">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bj-muted" />
                    <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchStudent} className={`${inputCls} py-2 pl-9`} />
                  </label>
                }>{t.classStudents} · {active.name}</CardTitle>
                {students.length === 0 ? <Empty icon={Users} text={t.noStudents} /> : (
                  <ol className="divide-y divide-bj-line">
                    {students.map((s, i) => (
                      <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5">
                        <span className="w-6 text-right text-xs font-bold text-bj-muted">{i + 1}</span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bj-brass-soft text-xs font-black text-bj-brass">
                          {s.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1 font-semibold text-bj-ink">{s.name}</span>
                        {s.studentCode && <span className="hidden font-mono text-xs text-bj-muted sm:inline">{s.studentCode}</span>}
                        <AwardPoints studentId={s.id} studentName={s.name} lang={lang} />
                      </li>
                    ))}
                  </ol>
                )}
              </Card>

              <div className="space-y-5">
                <Card className="p-5">
                  <div className="text-xs font-bold uppercase tracking-wide text-bj-muted">{active.academicYear}</div>
                  <div className="mt-1 text-3xl font-black text-bj-ink">{active.name}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {active.isHomeroom && <Badge tone="brass"><Star className="h-3 w-3" />{t.homeroom}</Badge>}
                    {active.mySubjects.map(name => <Badge key={name} tone="info">{name}</Badge>)}
                  </div>
                  {!active.isHomeroom && active.homeroomTeacher && (
                    <p className="mt-4 text-sm text-bj-ink-2"><span className="font-semibold text-bj-muted">{t.homeroom}:</span> {active.homeroomTeacher}</p>
                  )}
                </Card>
                <Card className="overflow-hidden">
                  <CardTitle>{t.classSubjects}</CardTitle>
                  {active.subjects.length === 0 ? <Empty icon={BookOpen} text={t.noSubjects} /> : (
                    <ul className="divide-y divide-bj-line">
                      {active.subjects.map(s => (
                        <li key={s.id} className="px-5 py-3">
                          <div className={`text-sm font-bold ${s.isMine ? 'text-bj-brass' : 'text-bj-ink'}`}>{s.name}</div>
                          <div className="text-xs text-bj-muted">{s.teacherName}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
