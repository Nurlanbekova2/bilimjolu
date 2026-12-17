'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { BarChart3, Loader2, Save, RefreshCw } from 'lucide-react'

type ClassSubject = { id: string; classId: string; className: string; academicYearId: string; subjectId: string; subjectName: string }
type Student = { id: string; classId: string; name: string; code: string }
type Term = { id: string; name: string; academicYearId: string }
type Grade = { id: string; studentId: string; classSubjectId: string; academicTermId: string; valueDisplay: string; gradeType: string; comment: string | null; gradedAt: string }
type Data = { classSubjects: ClassSubject[]; students: Student[]; terms: Term[]; grades: Grade[] }

export default function TeacherGrades() {
  const [data, setData] = useState<Data>({ classSubjects: [], students: [], terms: [], grades: [] })
  const [subjectId, setSubjectId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [termId, setTermId] = useState('')
  const [value, setValue] = useState('5')
  const [gradeType, setGradeType] = useState('current')
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/teacher/grades', { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Не удалось загрузить оценки')
      const next: Data = result
      setData(next)
      setSubjectId(current => next.classSubjects.some(item => item.id === current) ? current : next.classSubjects[0]?.id ?? '')
      const initialSubject = next.classSubjects[0]
      setStudentId(current => next.students.some(item => item.id === current && item.classId === initialSubject?.classId) ? current : next.students.find(item => item.classId === initialSubject?.classId)?.id ?? '')
      setTermId(current => next.terms.some(item => item.id === current) ? current : next.terms.find(item => item.academicYearId === initialSubject?.academicYearId)?.id ?? '')
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить оценки')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const selectedClass = data.classSubjects.find(item => item.id === subjectId)
  const students = useMemo(() => data.students.filter(item => item.classId === selectedClass?.classId), [data.students, selectedClass])
  const terms = data.terms.filter(item => item.academicYearId === selectedClass?.academicYearId)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true); setError(''); setMessage('')
    try {
      const response = await fetch('/api/teacher/grades', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classSubjectId: subjectId, studentId, termId, value, gradeType, comment }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Не удалось сохранить оценку')
      setMessage('Оценка сохранена')
      setComment('')
      await load()
    } catch (e) { setError(e instanceof Error ? e.message : 'Не удалось сохранить оценку') }
    finally { setSaving(false) }
  }

  return <div className="space-y-6">
    <div className="flex items-center gap-3"><div className="rounded-xl bg-amber-100 p-3"><BarChart3 className="h-6 w-6 text-amber-700" /></div><div><h1 className="text-2xl font-black text-slate-900">Оценки и успеваемость</h1><p className="text-sm text-slate-500">Оценки можно выставлять только ученикам назначенных вам классов</p></div></div>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>{error}</span><button type="button" onClick={() => { setLoading(true); void load() }} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 font-bold text-slate-800 shadow-sm"><RefreshCw className="h-4 w-4"/>Повторить</button></div>}
    {message && <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{message}</div>}
    {loading ? <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-slate-500" /></div> : <>
      <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold text-slate-700">Класс и предмет<select required value={subjectId} onChange={e => { const id = e.target.value; const chosen = data.classSubjects.find(item => item.id === id); setSubjectId(id); setStudentId(data.students.find(item => item.classId === chosen?.classId)?.id ?? ''); setTermId(data.terms.find(item => item.academicYearId === chosen?.academicYearId)?.id ?? '') }} className="w-full rounded-lg border border-slate-300 p-3"><option value="">Выберите предмет</option>{data.classSubjects.map(item => <option key={item.id} value={item.id}>{item.className} — {item.subjectName}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">Ученик<select required value={studentId} onChange={e => setStudentId(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3"><option value="">Выберите ученика</option>{students.map(item => <option key={item.id} value={item.id}>{item.name}{item.code ? ` (${item.code})` : ''}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">Четверть<select required value={termId} onChange={e => setTermId(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3"><option value="">Выберите четверть</option>{terms.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">Вид оценки<select value={gradeType} onChange={e => setGradeType(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3">{[['current','Текущая'],['control','Контрольная'],['homework','Домашняя'],['exam','Экзамен'],['term','За четверть'],['year','Годовая']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">Оценка (1–5)<input required type="number" min="1" max="5" step="1" value={value} onChange={e => setValue(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">Комментарий<textarea maxLength={500} value={comment} onChange={e => setComment(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" /></label>
        <button disabled={saving || !subjectId || !studentId || !termId} className="flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-3 font-bold text-white disabled:opacity-50 md:col-span-2">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Сохранить оценку</button>
      </form>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <h2 className="border-b border-slate-200 p-4 font-bold text-slate-900">Последние оценки по вашим предметам</h2>
        {data.grades.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-3">Ученик</th><th className="p-3">Предмет / класс</th><th className="p-3">Оценка</th><th className="p-3">Дата</th></tr></thead><tbody>{data.grades.slice(0,100).map(grade => { const pupil=data.students.find(item=>item.id===grade.studentId); const subject=data.classSubjects.find(item=>item.id===grade.classSubjectId); return <tr key={grade.id} className="border-t border-slate-100"><td className="p-3">{pupil?.name ?? 'Ученик'}</td><td className="p-3">{subject ? `${subject.className} — ${subject.subjectName}` : '—'}</td><td className="p-3 font-bold">{grade.valueDisplay}</td><td className="p-3">{new Date(grade.gradedAt).toLocaleDateString('ru-RU')}</td></tr> })}</tbody></table></div> : <p className="p-6 text-sm text-slate-500">Оценок пока нет</p>}
      </section>
    </>}
  </div>
}
