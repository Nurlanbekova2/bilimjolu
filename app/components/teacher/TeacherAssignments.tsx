'use client'

import { useCallback, useEffect, useState } from 'react'
import { ClipboardList, Loader2, Plus, RefreshCw } from 'lucide-react'

type Subject = { id: string; className: string; subjectName: string }
type Assignment = { id: string; title: string; dueAt: string | null; className: string; subject: string; submissionCount: number }

export default function TeacherAssignments() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [classSubjectId, setClassSubjectId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const load = useCallback(async () => {
    try {
      const [classResponse, assignmentResponse] = await Promise.all([fetch('/api/teacher/grades', { cache: 'no-store' }), fetch('/api/teacher/dashboard', { cache: 'no-store' })])
      const [classData, assignmentData] = await Promise.all([classResponse.json(), assignmentResponse.json()])
      if (!classResponse.ok || !classData.success) throw new Error(classData.message || 'Не удалось загрузить предметы')
      if (!assignmentResponse.ok || !assignmentData.success) throw new Error(assignmentData.message || 'Не удалось загрузить задания')
      setSubjects(classData.classSubjects)
      setClassSubjectId(current => classData.classSubjects.some((item: Subject) => item.id === current) ? current : classData.classSubjects[0]?.id ?? '')
      setAssignments(assignmentData.assignments ?? [])
    } catch (e) { setError(e instanceof Error ? e.message : 'Не удалось загрузить задания') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function create(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError(''); setSaved(false)
    try {
      const response = await fetch('/api/dashboard/workspace', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'createAssignment', classSubjectId, title, description, dueDate }) })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.message || 'Не удалось создать задание')
      setTitle(''); setDescription(''); setSaved(true); await load()
    } catch (e) { setError(e instanceof Error ? e.message : 'Не удалось создать задание') }
    finally { setSaving(false) }
  }

  return <div className="space-y-6">
    <div className="flex items-center gap-3"><ClipboardList className="h-8 w-8 text-slate-700" /><div><h1 className="text-2xl font-black">Домашние задания</h1><p className="text-sm text-slate-500">Публикуйте задания только для своих классов и предметов</p></div></div>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><span>{error}</span><button type="button" onClick={() => { setLoading(true); void load() }} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 font-bold text-slate-800 shadow-sm"><RefreshCw className="h-4 w-4"/>Повторить</button></div>}
    {saved && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">Задание опубликовано</p>}
    {loading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div> : <>
      <form onSubmit={create} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold">Класс и предмет<select required value={classSubjectId} onChange={e => setClassSubjectId(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3"><option value="">Выберите предмет</option>{subjects.map(item => <option key={item.id} value={item.id}>{item.className} — {item.subjectName}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold">Название<input required maxLength={255} value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" /></label>
        <label className="space-y-1 text-sm font-semibold">Описание<textarea maxLength={5000} value={description} onChange={e => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" /></label>
        <label className="space-y-1 text-sm font-semibold">Срок сдачи<input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" /></label>
        <button disabled={saving || !classSubjectId} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 p-3 font-bold text-white disabled:opacity-50 md:col-span-2">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Опубликовать задание</button>
      </form>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><h2 className="border-b border-slate-200 p-4 font-bold">Ваши опубликованные задания</h2>{assignments.length ? <div className="divide-y divide-slate-100">{assignments.map(item => <article key={item.id} className="p-4"><div className="font-bold">{item.title}</div><div className="mt-1 text-sm text-slate-500">{item.className} · {item.subject} · работ сдано: {item.submissionCount}{item.dueAt ? ` · срок ${new Date(item.dueAt).toLocaleDateString('ru-RU')}` : ''}</div></article>)}</div> : <p className="p-5 text-sm text-slate-500">Заданий пока нет</p>}</section>
    </>}
  </div>
}
