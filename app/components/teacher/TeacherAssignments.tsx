'use client'

import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, ChevronDown, ClipboardList, Plus, Trash2, Users } from 'lucide-react'
import { Badge, Button, Card, CardTitle, Empty, ErrorBox, Field, PageHeader, Spinner, SuccessBox, inputCls } from './ui'
import { WorkFileList, WorkFilePicker } from '@/app/components/WorkFiles'
import type { WorkFile } from '@/lib/work-file-limits'
import { TEACHER_T, formatDate, type Lang } from './i18n'

type Subject = { id: string; className: string; subjectName: string }
type Submission = { id: string; studentName: string; answerText: string | null; files: WorkFile[]; submittedAt: string; isLate: boolean; status: string; teacherComment: string | null; reviewedAt: string | null }
type Assignment = { id: string; title: string; description: string | null; dueAt: string | null; createdAt: string; className: string; subject: string; classSize: number; files: WorkFile[]; submissions: Submission[] }

export default function TeacherAssignments({ lang, focusReview }: { lang: Lang; focusReview?: boolean }) {
  const t = TEACHER_T[lang]
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [assignments, setAssignments] = useState<Assignment[] | null>(null)
  const [form, setForm] = useState({ classSubjectId: '', title: '', description: '', dueDate: '' })
  const [files, setFiles] = useState<File[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [open, setOpen] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [subjectRes, listRes] = await Promise.all([
        fetch(`/api/teacher/grades?lang=${lang}`, { cache: 'no-store' }),
        fetch(`/api/teacher/assignments?lang=${lang}`, { cache: 'no-store' }),
      ])
      const [subjectData, listData] = await Promise.all([subjectRes.json(), listRes.json()])
      if (!subjectRes.ok || !subjectData.success) throw new Error(subjectData.message || t.loadFailed)
      if (!listRes.ok || !listData.success) throw new Error(listData.message || t.loadFailed)
      setSubjects(subjectData.classSubjects)
      setForm(f => ({ ...f, classSubjectId: subjectData.classSubjects.some((s: Subject) => s.id === f.classSubjectId) ? f.classSubjectId : subjectData.classSubjects[0]?.id ?? '' }))
      const list = listData.assignments as Assignment[]
      setAssignments(list)
      if (focusReview) {
        const firstWaiting = list.find(a => a.submissions.some(s => s.status === 'submitted'))
        if (firstWaiting) setOpen(current => current ?? firstWaiting.id)
      }
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : t.loadFailed)
      setAssignments(current => current ?? [])
    }
  }, [lang, t.loadFailed, focusReview])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function create(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true); setError(''); setNotice('')
    try {
      const body = new FormData()
      Object.entries(form).forEach(([key, value]) => body.append(key, value))
      files.forEach(f => body.append('files', f))
      const response = await fetch('/api/teacher/assignments', { method: 'POST', body })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.success) throw new Error(data.message || t.loadFailed)
      setForm(f => ({ ...f, title: '', description: '', dueDate: '' }))
      setFiles([])
      setNotice(t.published)
      await load()
    } catch (e) { setError(e instanceof Error ? e.message : t.network) }
    finally { setSaving(false) }
  }

  async function removeAssignment(id: string) {
    if (!window.confirm(t.confirmDeleteAssignment)) return
    setError('')
    try {
      const response = await fetch(`/api/teacher/assignments?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.message || t.loadFailed)
      setAssignments(list => list?.filter(a => a.id !== id) ?? null)
    } catch (e) { setError(e instanceof Error ? e.message : t.network) }
  }

  async function review(submissionId: string, status: 'reviewed' | 'returned', teacherComment: string, grade: string, points: string) {
    setError('')
    const response = await fetch('/api/teacher/assignments', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId, status, teacherComment, ...(status === 'reviewed' ? { grade, points } : {}) }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || !data.success) { setError(data.message || t.network); return false }
    setAssignments(list => list?.map(a => ({
      ...a,
      submissions: a.submissions.map(s => s.id === submissionId ? { ...s, status, teacherComment: teacherComment || null, reviewedAt: new Date().toISOString() } : s),
    })) ?? null)
    return true
  }

  if (assignments === null) return <Spinner label={t.loading} />

  return (
    <div>
      <PageHeader icon={ClipboardList} title={t.assignments} />
      {error && <ErrorBox message={error} onRetry={() => void load()} retryLabel={t.retry} />}
      {notice && <SuccessBox message={notice} />}

      <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
        <Card className="h-fit xl:sticky xl:top-24">
          <CardTitle>{t.newAssignment}</CardTitle>
          {subjects.length === 0 ? <Empty icon={ClipboardList} text={t.noClassesYet} /> : (
            <form onSubmit={create} className="space-y-4 p-5">
              <Field label={t.classAndSubject}>
                <select required value={form.classSubjectId} onChange={e => setForm(f => ({ ...f, classSubjectId: e.target.value }))} className={inputCls}>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.className} — {s.subjectName}</option>)}
                </select>
              </Field>
              <Field label={t.title}>
                <input required maxLength={255} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} />
              </Field>
              <Field label={t.description}>
                <textarea rows={4} maxLength={5000} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={inputCls} />
              </Field>
              <Field label={t.dueDate}>
                <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} className={inputCls} />
              </Field>
              <div className="text-bj-ink-2"><WorkFilePicker lang={lang} files={files} onChange={setFiles} disabled={saving} /></div>
              <Button type="submit" icon={Plus} loading={saving} disabled={!form.classSubjectId || !form.title.trim()} className="w-full">{t.publish}</Button>
            </form>
          )}
        </Card>

        <div className="space-y-3">
          {assignments.length === 0 && <Card><Empty icon={ClipboardList} text={t.noAssignments} /></Card>}
          {assignments.map(a => {
            const waiting = a.submissions.filter(s => s.status === 'submitted').length
            const isOpen = open === a.id
            return (
              <Card key={a.id} as="article" className="overflow-hidden">
                <button type="button" onClick={() => setOpen(isOpen ? null : a.id)} aria-expanded={isOpen} className="flex w-full items-start gap-4 px-5 py-4 text-left transition hover:bg-bj-surface-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black text-bj-ink">{a.title}</h3>
                      {waiting > 0 && <Badge tone="warn">{t.waiting}: {waiting}</Badge>}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-bj-muted">
                      <span>{a.className} · {a.subject}</span>
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{a.dueAt ? `${t.due}: ${formatDate(a.dueAt, lang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}` : t.noDue}</span>
                      <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{t.submitted}: {a.submissions.length}{a.classSize ? ` / ${a.classSize}` : ''}</span>
                    </div>
                  </div>
                  <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-bj-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="border-t border-bj-line bg-bj-surface-2/60 px-5 py-4">
                    {a.description && <p className="mb-4 whitespace-pre-wrap text-sm leading-6 text-bj-ink-2">{a.description}</p>}
                    {a.files.length > 0 && <div className="-mt-1 mb-4 text-bj-ink-2"><WorkFileList files={a.files} /></div>}
                    <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-bj-muted">{t.submissions}</h4>
                    {a.submissions.length === 0 ? <p className="py-3 text-sm text-bj-muted">{t.noSubmissions}</p> : (
                      <div className="space-y-2">
                        {a.submissions.map(s => <SubmissionRow key={s.id} submission={s} lang={lang} onReview={review} />)}
                      </div>
                    )}
                    <div className="mt-4 flex justify-end">
                      <Button tone="danger" icon={Trash2} onClick={() => void removeAssignment(a.id)}>{t.deleteAssignment}</Button>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function SubmissionRow({ submission: s, lang, onReview }: { submission: Submission; lang: Lang; onReview: (id: string, status: 'reviewed' | 'returned', comment: string, grade: string, points: string) => Promise<boolean> }) {
  const t = TEACHER_T[lang]
  const [comment, setComment] = useState(s.teacherComment ?? '')
  const [grade, setGrade] = useState('')
  const [points, setPoints] = useState('')
  const [saving, setSaving] = useState<'reviewed' | 'returned' | null>(null)
  const statusBadge = s.status === 'reviewed' ? <Badge tone="good">{t.reviewed}</Badge>
    : s.status === 'returned' ? <Badge tone="bad">{t.returned}</Badge>
    : <Badge tone="warn">{t.waiting}</Badge>

  async function act(status: 'reviewed' | 'returned') {
    setSaving(status)
    if (await onReview(s.id, status, comment, grade, points)) { setGrade(''); setPoints('') }
    setSaving(null)
  }

  return (
    <div className="rounded-xl border border-bj-line bg-bj-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold text-bj-ink">{s.studentName}</span>
        {statusBadge}
        {s.isLate && <Badge tone="bad">{t.late}</Badge>}
        <span className="ml-auto text-xs font-semibold text-bj-muted">{formatDate(s.submittedAt, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-bj-ink-2">{s.answerText || (s.files.length === 0 && <span className="italic text-bj-muted">{t.noAnswer}</span>)}</p>
      <div className="text-bj-ink-2"><WorkFileList files={s.files} /></div>
      {/* A grade and points are given once, while the work is being accepted */}
      {s.status !== 'reviewed' && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
          <div role="group" aria-label={t.gradeForWork} className="flex items-center gap-1" title={t.gradeHint}>
            <span className="mr-1 text-xs font-bold text-bj-muted">{t.gradeForWork}</span>
            {['1', '2', '3', '4', '5'].map(v => (
              <button key={v} type="button" onClick={() => setGrade(g => g === v ? '' : v)} aria-pressed={grade === v}
                className={`h-9 w-9 rounded-xl border text-sm font-black ${grade === v ? 'bj-active border-transparent bg-bj-navy text-white' : 'border-bj-line bg-bj-surface-2 text-bj-ink'}`}>{v}</button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-bj-muted">{t.pointsForWork}
            <select value={points} onChange={e => setPoints(e.target.value)} className="h-9 rounded-xl border border-bj-line bg-bj-surface-2 px-2 text-sm text-bj-ink">
              <option value="">{t.none}</option>{[5, 10, 15, 20].map(n => <option key={n} value={n}>+{n}</option>)}
            </select>
          </label>
        </div>
      )}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input value={comment} maxLength={2000} onChange={e => setComment(e.target.value)} placeholder={t.teacherComment} className={inputCls} />
        <div className="flex shrink-0 gap-2">
          <Button tone="primary" loading={saving === 'reviewed'} disabled={saving !== null} onClick={() => void act('reviewed')}>{t.markReviewed}</Button>
          <Button tone="secondary" loading={saving === 'returned'} disabled={saving !== null} onClick={() => void act('returned')}>{t.markReturned}</Button>
        </div>
      </div>
    </div>
  )
}
