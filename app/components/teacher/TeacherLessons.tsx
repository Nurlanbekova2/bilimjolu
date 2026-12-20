'use client'

import { useCallback, useEffect, useState } from 'react'
import { BookOpen, ChevronDown, ExternalLink, FileText, Plus, Save, Trash2, Upload, X } from 'lucide-react'
import { Badge, Button, Card, CardTitle, Empty, ErrorBox, Field, PageHeader, Segmented, Spinner, SuccessBox, inputCls } from './ui'
import { TEACHER_T, formatDate, type Lang } from './i18n'
import { FILE_ACCEPT, MAX_FILE_BYTES } from '@/lib/material-file'

type ClassSubject = { id: string; classId: string; className: string; subjectName: string }
type Pupil = { id: string; classId: string; name: string }
type Mark = 'present' | 'absent' | 'late' | 'excused'
type Lesson = { id: string; classSubjectId: string; date: string; startTime: string; topic: string; homework: string; attendance: Record<string, Mark> }
type Material = { id: string; title: string; description: string | null; type: string; url: string | null; createdAt: string; className: string; subject: string; wholeSchool: boolean; byAdmin: boolean; author: string; mine: boolean }

const MARKS: Mark[] = ['present', 'absent', 'late', 'excused']
const TYPES = ['link', 'video', 'presentation', 'document', 'other'] as const

const T = {
  ru: {
    hint: 'Темы уроков, отметки НБ и учебные материалы. Ученики класса видят их в своём кабинете.', topics: 'Темы уроков', materials: 'Материалы',
    newLesson: 'Новый урок', date: 'Дата', topic: 'Тема урока', noTopic: 'Отметки НБ из журнала, тема не указана', homework: 'Что задано (необязательно)', addLesson: 'Добавить урок', lessonAdded: 'Урок добавлен. Отметьте отсутствующих.',
    noLessons: 'Вы ещё не добавили ни одного урока', attendance: 'Посещаемость', marked: 'Отмечено', notMarked: 'НБ не отмечены', saveMarks: 'Сохранить отметки', marksSaved: 'Посещаемость сохранена',
    marks: { present: 'Был', absent: 'НБ', late: 'Опоздал', excused: 'Уваж.' }, del: 'Удалить', confirmLesson: 'Удалить урок вместе с отметками посещаемости?', confirmMaterial: 'Удалить материал?',
    newMaterial: 'Новый материал', forWhom: 'Для кого', school: 'Вся школа', admin: 'Администрация', mine: 'Вы добавили', matTitle: 'Название', type: 'Вид', url: 'Ссылка (YouTube, Google Диск…)', text: 'Текст или пояснение', addMaterial: 'Добавить материал', materialAdded: 'Материал добавлен', noMaterials: 'Материалов пока нет', openLink: 'Открыть',
    file: 'Файл с компьютера или телефона', chooseFile: 'Выбрать файл', fileHint: 'PDF, Word, PowerPoint, Excel, картинки, аудио — до 4 МБ', tooBig: 'Файл больше 4 МБ. Загрузите его на Google Диск и добавьте ссылку.', removeFile: 'Убрать файл',
    types: { file: 'Файл', link: 'Ссылка', video: 'Видео', presentation: 'Презентация', document: 'Документ', other: 'Текст' },
  },
  kg: {
    hint: 'Сабактын темалары, НБ белгилери жана окуу материалдары. Класстын окуучулары аларды өз кабинетинен көрүшөт.', topics: 'Сабактын темалары', materials: 'Материалдар',
    newLesson: 'Жаңы сабак', date: 'Күнү', topic: 'Сабактын темасы', noTopic: 'Журналдан НБ белгилери, темасы жазылган эмес', homework: 'Эмне берилди (милдеттүү эмес)', addLesson: 'Сабак кошуу', lessonAdded: 'Сабак кошулду. Келбегендерди белгилеңиз.',
    noLessons: 'Сиз азырынча сабак кошо элексиз', attendance: 'Катышуу', marked: 'Белгиленди', notMarked: 'НБ белгилене элек', saveMarks: 'Белгилерди сактоо', marksSaved: 'Катышуу сакталды',
    marks: { present: 'Келди', absent: 'НБ', late: 'Кечикти', excused: 'Себептүү' }, del: 'Өчүрүү', confirmLesson: 'Сабакты катышуу белгилери менен кошо өчүрөсүзбү?', confirmMaterial: 'Материалды өчүрөсүзбү?',
    newMaterial: 'Жаңы материал', forWhom: 'Ким үчүн', school: 'Бүт мектеп', admin: 'Администрация', mine: 'Сиз коштуңуз', matTitle: 'Аталышы', type: 'Түрү', url: 'Шилтеме (YouTube, Google Диск…)', text: 'Текст же түшүндүрмө', addMaterial: 'Материал кошуу', materialAdded: 'Материал кошулду', noMaterials: 'Азырынча материал жок', openLink: 'Ачуу',
    file: 'Компьютерден же телефондон файл', chooseFile: 'Файл тандоо', fileHint: 'PDF, Word, PowerPoint, Excel, сүрөттөр, аудио — 4 МБга чейин', tooBig: 'Файл 4 МБдан чоң. Аны Google Дискке жүктөп, шилтемесин кошуңуз.', removeFile: 'Файлды алып салуу',
    types: { file: 'Файл', link: 'Шилтеме', video: 'Видео', presentation: 'Презентация', document: 'Документ', other: 'Текст' },
  },
  en: {
    hint: 'Lesson topics, absences and study materials. Students of the class see them in their cabinet.', topics: 'Lesson topics', materials: 'Materials',
    newLesson: 'New lesson', date: 'Date', topic: 'Lesson topic', noTopic: 'Absences from the grade book, no topic', homework: 'Homework (optional)', addLesson: 'Add lesson', lessonAdded: 'Lesson added. Mark who was absent.',
    noLessons: 'You have not added any lessons yet', attendance: 'Attendance', marked: 'Marked', notMarked: 'Attendance not marked', saveMarks: 'Save attendance', marksSaved: 'Attendance saved',
    marks: { present: 'Present', absent: 'Absent', late: 'Late', excused: 'Excused' }, del: 'Delete', confirmLesson: 'Delete the lesson together with its attendance?', confirmMaterial: 'Delete this material?',
    newMaterial: 'New material', forWhom: 'For whom', school: 'Whole school', admin: 'Administration', mine: 'Added by you', matTitle: 'Title', type: 'Type', url: 'Link (YouTube, Google Drive…)', text: 'Text or explanation', addMaterial: 'Add material', materialAdded: 'Material added', noMaterials: 'No materials yet', openLink: 'Open',
    file: 'File from your device', chooseFile: 'Choose a file', fileHint: 'PDF, Word, PowerPoint, Excel, images, audio — up to 4 MB', tooBig: 'The file is larger than 4 MB. Upload it to Google Drive and add the link.', removeFile: 'Remove file',
    types: { file: 'File', link: 'Link', video: 'Video', presentation: 'Presentation', document: 'Document', other: 'Text' },
  },
}

function localToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function TeacherLessons({ lang }: { lang: Lang }) {
  const base = TEACHER_T[lang]
  const t = T[lang]
  const [view, setView] = useState<'topics' | 'materials'>('topics')
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([])
  const [students, setStudents] = useState<Pupil[]>([])
  const [lessons, setLessons] = useState<Lesson[] | null>(null)
  const [materials, setMaterials] = useState<Material[]>([])
  const [classSubjectId, setClassSubjectId] = useState('')
  const [lesson, setLesson] = useState({ date: localToday(), topic: '', homework: '' })
  const [materialFor, setMaterialFor] = useState('')
  const [material, setMaterial] = useState({ title: '', type: 'link', url: '', description: '' })
  const [file, setFile] = useState<File | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([fetch(`/api/teacher/lessons?lang=${lang}`, { cache: 'no-store' }), fetch(`/api/teacher/materials?lang=${lang}`, { cache: 'no-store' })])
      const [ld, md] = await Promise.all([a.json(), b.json()])
      if (!a.ok || !ld.success) throw new Error(ld.message || base.loadFailed)
      if (!b.ok || !md.success) throw new Error(md.message || base.loadFailed)
      setClassSubjects(ld.classSubjects); setStudents(ld.students); setLessons(ld.lessons); setMaterials(md.materials); setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : base.loadFailed)
      setLessons(current => current ?? [])
    }
  }, [lang, base.loadFailed])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const selected = classSubjects.find(c => c.id === classSubjectId) ?? classSubjects[0]
  // A teacher without subjects yet can still share something with the whole school.
  const audience = materialFor || (selected?.id ?? 'school')

  /** Send a change to the API; returns the answer, or null after showing the error. */
  async function send(url: string, method: string, body?: object | FormData) {
    setSaving(true); setError(''); setNotice('')
    try {
      const res = await fetch(url, { method, ...(body instanceof FormData ? { body } : body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || base.loadFailed)
      return data as { id?: string }
    } catch (e) {
      setError(e instanceof Error ? e.message : base.network)
      return null
    } finally { setSaving(false) }
  }

  async function addLesson(event: React.FormEvent) {
    event.preventDefault()
    const data = await send('/api/teacher/lessons', 'POST', { classSubjectId: selected?.id, ...lesson })
    if (!data) return
    setLesson(l => ({ ...l, topic: '', homework: '' }))
    await load()
    setNotice(t.lessonAdded); setOpen(data.id ?? null)
  }

  async function addMaterial(event: React.FormEvent) {
    event.preventDefault()
    const form = new FormData()
    for (const [key, value] of Object.entries({ classSubjectId: audience, ...material })) form.append(key, value)
    if (file) form.append('file', file)
    if (!await send('/api/teacher/materials', 'POST', form)) return
    setFile(null)
    setMaterial(m => ({ ...m, title: '', url: '', description: '' }))
    await load(); setNotice(t.materialAdded)
  }

  function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0]
    event.target.value = ''
    if (!chosen) return
    if (chosen.size > MAX_FILE_BYTES) { setError(t.tooBig); return }
    setError(''); setFile(chosen)
    setMaterial(m => ({ ...m, title: m.title || chosen.name.replace(/\.[^.]+$/, '') }))
  }

  async function saveMarks(id: string, marks: Record<string, Mark>) {
    if (!await send('/api/teacher/lessons', 'PUT', { lessonId: id, marks })) return
    setLessons(list => list?.map(l => l.id === id ? { ...l, attendance: marks } : l) ?? null)
    setNotice(t.marksSaved); setOpen(null)
  }

  async function remove(kind: 'lessons' | 'materials', id: string) {
    if (!window.confirm(kind === 'lessons' ? t.confirmLesson : t.confirmMaterial)) return
    if (!await send(`/api/teacher/${kind}?id=${encodeURIComponent(id)}`, 'DELETE')) return
    if (kind === 'lessons') setLessons(list => list?.filter(l => l.id !== id) ?? null)
    else setMaterials(list => list.filter(m => m.id !== id))
  }

  if (lessons === null) return <Spinner label={base.loading} />

  const classField = (
    <Field label={base.classAndSubject}>
      <select required value={selected?.id ?? ''} onChange={e => setClassSubjectId(e.target.value)} className={inputCls}>
        {classSubjects.map(c => <option key={c.id} value={c.id}>{c.className} — {c.subjectName}</option>)}
      </select>
    </Field>
  )

  return (
    <div>
      <PageHeader icon={BookOpen} title={base.lessons} hint={t.hint}
        action={<Segmented value={view} onChange={v => { setView(v); setNotice('') }} options={[{ value: 'topics', label: t.topics }, { value: 'materials', label: t.materials }]} />} />
      {error && <ErrorBox message={error} onRetry={() => void load()} retryLabel={base.retry} />}
      {notice && <SuccessBox message={notice} />}

      {view === 'topics' && classSubjects.length === 0 ? <Card><Empty icon={BookOpen} text={base.noClassesYet} /></Card> : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
          <Card className="h-fit">
            <CardTitle>{view === 'topics' ? t.newLesson : t.newMaterial}</CardTitle>
            {view === 'topics' ? (
              <form onSubmit={addLesson} className="space-y-4 p-5">
                {classField}
                <Field label={t.date}><input type="date" required value={lesson.date} onChange={e => setLesson(l => ({ ...l, date: e.target.value }))} className={inputCls} /></Field>
                <Field label={t.topic}><input required maxLength={255} value={lesson.topic} onChange={e => setLesson(l => ({ ...l, topic: e.target.value }))} className={inputCls} /></Field>
                <Field label={t.homework}><textarea rows={2} maxLength={5000} value={lesson.homework} onChange={e => setLesson(l => ({ ...l, homework: e.target.value }))} className={inputCls} /></Field>
                <Button type="submit" icon={Plus} loading={saving} disabled={!lesson.topic.trim()} className="w-full">{t.addLesson}</Button>
              </form>
            ) : (
              <form onSubmit={addMaterial} className="space-y-4 p-5">
                <Field label={t.forWhom}>
                  <select value={audience} onChange={e => setMaterialFor(e.target.value)} className={inputCls}>
                    {classSubjects.map(c => <option key={c.id} value={c.id}>{c.className} — {c.subjectName}</option>)}
                    <option value="school">{t.school}</option>
                  </select>
                </Field>
                <Field label={t.matTitle}><input required maxLength={255} value={material.title} onChange={e => setMaterial(m => ({ ...m, title: e.target.value }))} className={inputCls} /></Field>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wide text-bj-muted">{t.file}</span>
                  {file ? (
                    <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-bj-brass/50 bg-bj-brass-soft px-3.5 py-2.5">
                      <FileText className="h-4 w-4 shrink-0 text-bj-brass" /><span className="min-w-0 flex-1 truncate text-sm font-semibold text-bj-ink">{file.name}</span>
                      <button type="button" onClick={() => setFile(null)} aria-label={t.removeFile} className="rounded-lg p-1 text-bj-ink-2 hover:text-bj-bad"><X className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-bj-line px-3.5 py-4 text-sm font-bold text-bj-ink transition focus-within:border-bj-brass hover:border-bj-brass">
                      <Upload className="h-4 w-4 text-bj-brass" />{t.chooseFile}<input type="file" accept={FILE_ACCEPT} onChange={chooseFile} className="sr-only" />
                    </label>
                  )}
                  <p className="mt-1.5 text-xs text-bj-muted">{t.fileHint}</p>
                </div>
                {!file && <><Field label={t.type}>
                  <select value={material.type} onChange={e => setMaterial(m => ({ ...m, type: e.target.value }))} className={inputCls}>
                    {TYPES.map(x => <option key={x} value={x}>{t.types[x]}</option>)}
                  </select>
                </Field>
                <Field label={t.url}><input type="url" maxLength={2000} placeholder="https://" value={material.url} onChange={e => setMaterial(m => ({ ...m, url: e.target.value }))} className={inputCls} /></Field></>}
                <Field label={t.text}><textarea rows={5} maxLength={10000} value={material.description} onChange={e => setMaterial(m => ({ ...m, description: e.target.value }))} className={inputCls} /></Field>
                <Button type="submit" icon={Plus} loading={saving} disabled={!material.title.trim() || (!file && !material.url.trim() && !material.description.trim())} className="w-full">{t.addMaterial}</Button>
              </form>
            )}
          </Card>

          <div className="min-w-0 space-y-3">
            {view === 'topics' && lessons.length === 0 && <Card><Empty icon={BookOpen} text={t.noLessons} /></Card>}
            {view === 'topics' && lessons.map(l => {
              const cs = classSubjects.find(c => c.id === l.classSubjectId)
              const values = Object.values(l.attendance)
              const absent = values.filter(v => v === 'absent').length
              const isOpen = open === l.id
              return (
                <Card key={l.id} as="article" className="overflow-hidden">
                  <button type="button" onClick={() => setOpen(isOpen ? null : l.id)} aria-expanded={isOpen} className="flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-bj-surface-2 sm:px-5">
                    <span className="min-w-0 flex-1">
                      <span className="block font-black text-bj-ink">{l.topic || <span className="italic text-bj-muted">{t.noTopic}</span>}</span>
                      <span className="mt-1 block text-xs font-semibold text-bj-muted">{formatDate(l.date, lang)} · {cs?.className} · {cs?.subjectName}</span>
                      <span className="mt-2 block">{values.length === 0 ? <Badge tone="warn">{t.notMarked}</Badge> : <Badge tone={absent ? 'bad' : 'good'}>{t.marked} · {t.marks.absent}: {absent}</Badge>}</span>
                    </span>
                    <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-bj-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="border-t border-bj-line bg-bj-surface-2/60 px-4 py-4 sm:px-5">
                      {l.homework && <p className="mb-4 whitespace-pre-wrap text-sm text-bj-ink-2">{l.homework}</p>}
                      <AttendanceForm lang={lang} students={students.filter(s => s.classId === cs?.classId)} initial={l.attendance} saving={saving} onSave={marks => void saveMarks(l.id, marks)} />
                      <div className="mt-4 flex justify-end"><Button tone="danger" icon={Trash2} onClick={() => void remove('lessons', l.id)}>{t.del}</Button></div>
                    </div>
                  )}
                </Card>
              )
            })}

            {view === 'materials' && materials.length === 0 && <Card><Empty icon={FileText} text={t.noMaterials} /></Card>}
            {view === 'materials' && materials.map(m => (
              <Card key={m.id} as="article" className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">{t.types[m.type as keyof typeof t.types] ?? m.type}</Badge>
                  <span className="text-xs font-semibold text-bj-muted">{m.wholeSchool ? t.school : `${m.className} · ${m.subject}`} · {formatDate(m.createdAt, lang)}</span>
                  <span className="text-xs font-bold text-bj-brass">{m.mine ? t.mine : m.byAdmin ? t.admin : m.author}</span>
                </div>
                <h3 className="mt-2 font-black text-bj-ink">{m.title}</h3>
                {m.description && <p className="mt-1.5 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-bj-ink-2">{m.description}</p>}
                <div className="mt-3 flex items-center justify-between gap-2">
                  {m.url ? <a href={m.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-bj-brass hover:underline"><ExternalLink className="h-4 w-4" />{t.openLink}</a> : <span />}
                  {m.mine && <Button tone="danger" icon={Trash2} onClick={() => void remove('materials', m.id)}>{t.del}</Button>}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function AttendanceForm({ lang, students, initial, saving, onSave }: { lang: Lang; students: Pupil[]; initial: Record<string, Mark>; saving: boolean; onSave: (marks: Record<string, Mark>) => void }) {
  const t = T[lang]
  // Everyone counts as present until the teacher marks otherwise.
  const [marks, setMarks] = useState<Record<string, Mark>>(() => Object.fromEntries(students.map(s => [s.id, initial[s.id] ?? 'present'])))
  if (students.length === 0) return <p className="text-sm text-bj-muted">{TEACHER_T[lang].noStudents}</p>
  const on: Record<Mark, string> = { present: 'bg-bj-good-soft text-bj-good border-bj-good/40', absent: 'bg-bj-bad-soft text-bj-bad border-bj-bad/40', late: 'bg-bj-warn-soft text-bj-warn border-bj-warn/40', excused: 'bg-bj-info-soft text-bj-info border-bj-info/40' }
  return (
    <div>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-bj-muted">{t.attendance}</h3>
      <ul className="divide-y divide-bj-line rounded-xl border border-bj-line bg-bj-surface">
        {students.map(s => (
          <li key={s.id} className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-semibold text-bj-ink">{s.name}</span>
            <span role="group" aria-label={s.name} className="grid grid-cols-4 gap-1 sm:flex">
              {MARKS.map(m => (
                <button key={m} type="button" aria-pressed={marks[s.id] === m} onClick={() => setMarks(v => ({ ...v, [s.id]: m }))}
                  className={`h-9 rounded-lg border px-2 text-xs font-bold sm:min-w-16 ${marks[s.id] === m ? on[m] : 'border-bj-line text-bj-muted hover:text-bj-ink'}`}>{t.marks[m]}</button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <Button icon={Save} loading={saving} onClick={() => onSave(marks)} className="mt-3 w-full sm:w-auto">{t.saveMarks}</Button>
    </div>
  )
}
