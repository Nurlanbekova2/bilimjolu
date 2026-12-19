'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { BookMarked, Loader2, Search, X } from 'lucide-react'
import { Badge, Card, Empty, ErrorBox, Field, PageHeader, Spinner, SuccessBox, gradeTone, inputCls } from './ui'
import { TEACHER_T, formatDate, type Lang } from './i18n'

type ClassSubject = { id: string; classId: string; className: string; academicYearId: string; subjectId: string; subjectName: string }
type Student = { id: string; classId: string; name: string; code: string }
type Term = { id: string; name: string; academicYearId: string }
type Grade = { id: string; studentId: string; classSubjectId: string; academicTermId: string; valueDisplay: string; gradeType: string; comment: string | null; gradedAt: string }
type Data = { classSubjects: ClassSubject[]; students: Student[]; terms: Term[]; grades: Grade[]; currentTermId: string | null }

const GRADE_TYPES = ['current', 'control', 'homework', 'exam', 'term', 'year'] as const
const TYPE_KEY = { current: 'gtCurrent', control: 'gtControl', homework: 'gtHomework', exam: 'gtExam', term: 'gtTerm', year: 'gtYear' } as const

export default function TeacherGrades({ lang }: { lang: Lang }) {
  const t = TEACHER_T[lang]
  const [data, setData] = useState<Data | null>(null)
  const [subjectId, setSubjectId] = useState('')
  const [termId, setTermId] = useState('')
  const [gradeType, setGradeType] = useState<(typeof GRADE_TYPES)[number]>('current')
  const [comment, setComment] = useState('')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/teacher/grades?lang=${lang}`, { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || t.loadFailed)
      setData(result as Data)
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : t.loadFailed)
    }
  }, [lang, t.loadFailed])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  // Keep the selected class/term valid whenever data changes.
  const selected = data?.classSubjects.find(c => c.id === subjectId) ?? data?.classSubjects[0]
  const terms = useMemo(() => data?.terms.filter(x => x.academicYearId === selected?.academicYearId) ?? [], [data, selected])
  const term = terms.find(x => x.id === termId) ?? terms.find(x => x.id === data?.currentTermId) ?? terms[0]

  const students = useMemo(() => {
    const list = data?.students.filter(s => s.classId === selected?.classId) ?? []
    const q = query.trim().toLowerCase()
    return q ? list.filter(s => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)) : list
  }, [data, selected, query])

  const gradesByStudent = useMemo(() => {
    const map = new Map<string, Grade[]>()
    for (const g of data?.grades ?? []) {
      if (g.classSubjectId !== selected?.id || g.academicTermId !== term?.id) continue
      const list = map.get(g.studentId) ?? []
      list.push(g)
      map.set(g.studentId, list)
    }
    for (const list of map.values()) list.sort((a, b) => a.gradedAt.localeCompare(b.gradedAt))
    return map
  }, [data, selected, term])

  function showFlash(text: string) {
    setFlash(text)
    window.setTimeout(() => setFlash(current => (current === text ? '' : current)), 2500)
  }

  async function give(studentId: string, value: number) {
    if (!selected || !term) return
    setBusy(`${studentId}:${value}`); setError('')
    try {
      const response = await fetch('/api/teacher/grades', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classSubjectId: selected.id, studentId, termId: term.id, value, gradeType, comment }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || t.loadFailed)
      setData(prev => prev ? { ...prev, grades: [result.grade as Grade, ...prev.grades] } : prev)
      setComment('')
      const pupil = data?.students.find(s => s.id === studentId)
      showFlash(`${t.saved}: ${pupil?.name ?? ''} — ${value}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : t.network)
    } finally { setBusy(null) }
  }

  async function remove(grade: Grade) {
    if (!window.confirm(t.confirmDeleteGrade)) return
    setBusy(grade.id); setError('')
    try {
      const response = await fetch(`/api/teacher/grades?id=${encodeURIComponent(grade.id)}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || t.loadFailed)
      setData(prev => prev ? { ...prev, grades: prev.grades.filter(g => g.id !== grade.id) } : prev)
    } catch (e) {
      setError(e instanceof Error ? e.message : t.network)
    } finally { setBusy(null) }
  }

  if (!data && !error) return <Spinner label={t.loading} />

  return (
    <div>
      <PageHeader icon={BookMarked} title={t.journal} hint={t.journalHint} />
      {error && <ErrorBox message={error} onRetry={() => void load()} retryLabel={t.retry} />}
      {flash && <SuccessBox message={flash} />}

      {data && data.classSubjects.length === 0 && <Card><Empty icon={BookMarked} text={t.noClassesYet} /></Card>}

      {data && selected && (
        <>
          <Card className="mb-5 p-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label={t.classAndSubject}>
                <select value={selected.id} onChange={e => { setSubjectId(e.target.value); setTermId('') }} className={inputCls}>
                  {data.classSubjects.map(c => <option key={c.id} value={c.id}>{c.className} — {c.subjectName}</option>)}
                </select>
              </Field>
              <Field label={t.term}>
                <select value={term?.id ?? ''} onChange={e => setTermId(e.target.value)} className={inputCls} disabled={!terms.length}>
                  {terms.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
              </Field>
              <Field label={t.gradeType}>
                <select value={gradeType} onChange={e => setGradeType(e.target.value as typeof gradeType)} className={inputCls}>
                  {GRADE_TYPES.map(g => <option key={g} value={g}>{t[TYPE_KEY[g]]}</option>)}
                </select>
              </Field>
              <Field label={t.comment}>
                <input value={comment} maxLength={500} onChange={e => setComment(e.target.value)} className={inputCls} />
              </Field>
            </div>
          </Card>

          {!term ? <Card><Empty icon={BookMarked} text={t.noTerms} /></Card> : (
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bj-line px-5 py-4">
                <div>
                  <h2 className="text-[15px] font-black text-bj-ink">{selected.className} · {selected.subjectName}</h2>
                  <p className="text-xs font-semibold text-bj-muted">{term.name} · {t[TYPE_KEY[gradeType]]}</p>
                </div>
                <label className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bj-muted" />
                  <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchStudent} className={`${inputCls} pl-9`} />
                </label>
              </div>
              {students.length === 0 ? <Empty icon={BookMarked} text={t.noStudents} /> : (
                <div className="divide-y divide-bj-line">
                  {students.map((s, index) => {
                    const grades = gradesByStudent.get(s.id) ?? []
                    const numeric = grades.map(g => Number(g.valueDisplay)).filter(n => n > 0)
                    const avg = numeric.length ? numeric.reduce((a, b) => a + b, 0) / numeric.length : null
                    return (
                      <div key={s.id} className="grid items-center gap-3 px-5 py-3.5 md:grid-cols-[minmax(200px,1.2fr)_2fr_auto]">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="w-6 text-right text-xs font-bold text-bj-muted">{index + 1}</span>
                          <div className="min-w-0">
                            <div className="truncate font-bold text-bj-ink">{s.name}</div>
                            {s.code && <div className="text-[11px] font-semibold text-bj-muted">{s.code}</div>}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {grades.map(g => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => void remove(g)}
                              disabled={busy === g.id}
                              title={`${t[TYPE_KEY[g.gradeType as keyof typeof TYPE_KEY] ?? 'gtCurrent']} · ${formatDate(g.gradedAt, lang, { day: 'numeric', month: 'short' })}${g.comment ? ` · ${g.comment}` : ''} — ${t.deleteGrade}`}
                              className="group relative"
                            >
                              <Badge tone={gradeTone(g.valueDisplay)}>
                                <span className="text-sm">{g.valueDisplay}</span>
                                {g.gradeType !== 'current' && <span className="opacity-70">·{t[TYPE_KEY[g.gradeType as keyof typeof TYPE_KEY] ?? 'gtCurrent']?.slice(0, 3)}</span>}
                                <X className="hidden h-3 w-3 group-hover:inline" />
                              </Badge>
                            </button>
                          ))}
                          {avg !== null && <span className="ml-1 text-xs font-bold text-bj-muted">{t.average}: <span className="text-bj-ink">{avg.toFixed(1)}</span></span>}
                        </div>
                        <div className="flex items-center gap-1" aria-label={`${t.addGrade}: ${s.name}`}>
                          {[1, 2, 3, 4, 5].map(v => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => void give(s.id, v)}
                              disabled={busy !== null}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-bj-line bg-bj-surface-2 text-sm font-black text-bj-ink transition hover:-translate-y-0.5 hover:border-bj-brass hover:bg-bj-brass-soft disabled:opacity-50"
                            >
                              {busy === `${s.id}:${v}` ? <Loader2 className="h-4 w-4 animate-spin" /> : v}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  )
}
