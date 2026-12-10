'use client'

import React, { useMemo, useState } from 'react'
import { CalendarDays, ClipboardCheck, ClipboardList, GraduationCap, Loader2, Send } from 'lucide-react'
import type { Locale } from '@/app/i18n/config'
import Dropdown from '@/app/components/Dropdown'

export type DashboardData = {
  role: 'student' | 'teacher'
  locale: Locale
  classSubjects: Array<{ id: string; className: string; subject: string }>
  lessons: Array<{
    id: string
    date: string
    startTime: string
    endTime: string
    topic: string
    homework: string
    status: string
    className: string
    subject: string
  }>
  assignments: Array<{
    id: string
    title: string
    description: string
    dueDate: string
    className: string
    subject: string
    submitted: boolean
  }>
  grades: Array<{ id: string; value: string; comment: string; date: string; subject: string; studentName?: string }>
  attendance: Array<{ id: string; status: string; date: string; topic: string; lateMinutes: number | null; reason: string; studentName?: string }>
  submissions: Array<{ id: string; assignmentTitle: string; status: string; answerText: string; submittedAt: string; studentName?: string }>
}

const COPY = {
  ru: {
    lessons: 'Уроки и расписание',
    addLesson: 'Добавить урок',
    addAssignment: 'Задать домашнее задание',
    assignments: 'Домашние задания',
    homework: 'Домашнее задание',
    grades: 'Оценки',
    attendance: 'Посещаемость',
    submissions: 'Сданные работы',
    classSubject: 'Класс и предмет',
    date: 'Дата',
    start: 'Начало',
    end: 'Конец',
    topic: 'Тема урока',
    title: 'Название',
    description: 'Описание',
    dueDate: 'Сдать до',
    answer: 'Ответ или описание выполненной работы',
    save: 'Сохранить',
    submit: 'Сдать',
    noLessons: 'Уроки пока не добавлены.',
    noAssignments: 'Домашних заданий пока нет.',
    noGrades: 'Оценок пока нет.',
    noAttendance: 'Данных о посещаемости пока нет.',
    noSubmissions: 'Сданных работ пока нет.',
    successLesson: 'Урок сохранён.',
    successAssignment: 'Задание опубликовано.',
    successSubmission: 'Работа сдана.',
  },
  kg: {
    lessons: 'Сабактар жана график',
    addLesson: 'Сабак кошуу',
    addAssignment: 'Үй тапшырмасын берүү',
    assignments: 'Үй тапшырмалары',
    homework: 'Үй тапшырмасы',
    grades: 'Баалар',
    attendance: 'Сабакка катышуу',
    submissions: 'Тапшырылган иштер',
    classSubject: 'Класс жана предмет',
    classSubjectLabel: 'Класс жана предмет',
    date: 'Күн',
    start: 'Башталуу',
    end: 'Аяктоо',
    topic: 'Сабактын темасы',
    title: 'Аталышы',
    description: 'Сүрөттөмө',
    dueDate: 'Аткаруу мөөнөтү',
    answer: 'Жооп же аткарылган иштин сүрөттөмөсү',
    save: 'Сактоо',
    submit: 'Тапшыруу',
    noLessons: 'Сабактар азырынча кошула элек.',
    noAssignments: 'Үй тапшырмасы азырынча жок.',
    noGrades: 'Баалар азырынча жок.',
    noAttendance: 'Сабакка катышуу маалыматы азырынча жок.',
    noSubmissions: 'Тапшырылган иштер азырынча жок.',
    successLesson: 'Сабак сакталды.',
    successAssignment: 'Тапшырма жарыяланды.',
    successSubmission: 'Иш тапшырылды.',
  },
  en: {
    lessons: 'Lessons and schedule',
    addLesson: 'Add lesson',
    addAssignment: 'Create homework',
    assignments: 'Homework',
    homework: 'Homework',
    grades: 'Grades',
    attendance: 'Attendance',
    submissions: 'Submitted work',
    classSubject: 'Class and subject',
    date: 'Date',
    start: 'Starts',
    end: 'Ends',
    topic: 'Lesson topic',
    title: 'Title',
    description: 'Description',
    dueDate: 'Due date',
    answer: 'Answer or description of completed work',
    save: 'Save',
    submit: 'Submit',
    noLessons: 'No lessons have been added yet.',
    noAssignments: 'No homework yet.',
    noGrades: 'No grades yet.',
    noAttendance: 'No attendance records yet.',
    noSubmissions: 'No submitted work yet.',
    successLesson: 'Lesson saved.',
    successAssignment: 'Assignment published.',
    successSubmission: 'Work submitted.',
  },
} satisfies Record<Locale, Record<string, string>>

async function postAction(payload: Record<string, unknown>) {
  const response = await fetch('/api/dashboard/workspace', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json()
  if (!response.ok || !data.success) throw new Error(data.message || 'Ошибка сервера')
}

export default function DashboardWorkspace({ data }: { data: DashboardData }) {
  const t = COPY[data.locale]
  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [lesson, setLesson] = useState({ classSubjectId: data.classSubjects[0]?.id ?? '', className: '', lessonDate: today, startTime: '08:00', endTime: '08:45', topic: '', homeworkSummary: '' })
  const [assignment, setAssignment] = useState({ classSubjectId: data.classSubjects[0]?.id ?? '', className: '', lessonId: '', title: '', description: '', dueDate: today })
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [completedLessons, setCompletedLessons] = useState<Record<string, boolean>>({})
  const [completedAssignments, setCompletedAssignments] = useState<Record<string, boolean>>({})

  function toggleLesson(id: string) {
    setCompletedLessons(current => {
      const next = { ...current, [id]: !current[id] }
      localStorage.setItem('bilim-completed-lessons', JSON.stringify(next))
      return next
    })
  }

  function toggleAssignment(id: string) {
    setCompletedAssignments(current => {
      const next = { ...current, [id]: !current[id] }
      localStorage.setItem('bilim-completed-assignments', JSON.stringify(next))
      return next
    })
  }

  async function save(action: 'createLesson' | 'createAssignment', payload: Record<string, unknown>, successText: string) {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await postAction({ action, ...payload })
      setMessage(successText)
      window.location.reload()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Ошибка сервера')
    } finally {
      setSaving(false)
    }
  }

  async function submitAssignment(assignmentId: string) {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await postAction({ action: 'submitAssignment', assignmentId, answerText: answers[assignmentId] ?? '' })
      setMessage(t.successSubmission)
      window.location.reload()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Ошибка сервера')
    } finally {
      setSaving(false)
    }
  }

  const inputClass = 'w-full rounded-xl border border-[#E2D9CB] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1A2744] outline-none focus:border-[#1A2744]'

  return (
    <div className="mt-10 space-y-8 border-t border-[#E2D9CB] pt-8">
      {message && <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-bold text-green-800">{message}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}

      {data.role === 'teacher' && (
        <section className="grid gap-4 lg:grid-cols-2">
          <form className="space-y-3 rounded-2xl border border-[#E2D9CB] p-5" onSubmit={event => { event.preventDefault(); void save('createLesson', lesson, t.successLesson) }}>
            <h2 className="flex items-center gap-2 text-lg font-black text-[#1A2744]"><CalendarDays className="h-5 w-5" />{t.addLesson}</h2>
            <Dropdown
              value={lesson.classSubjectId}
              onChange={(value) => setLesson(current => ({ ...current, classSubjectId: value }))}
              options={data.classSubjects.map(item => ({ value: item.id, label: `${item.className} — ${item.subject}` }))}
            />
            {data.classSubjects.length === 0 && (
              <input className={inputClass} placeholder="Класс, например 9А" value={lesson.className} onChange={event => setLesson(current => ({ ...current, className: event.target.value }))} />
            )}
            <div className="grid grid-cols-3 gap-2">
              <input aria-label={t.date} type="date" className={inputClass} value={lesson.lessonDate} onChange={event => setLesson(current => ({ ...current, lessonDate: event.target.value }))} />
              <input aria-label={t.start} type="time" className={inputClass} value={lesson.startTime} onChange={event => setLesson(current => ({ ...current, startTime: event.target.value }))} />
              <input aria-label={t.end} type="time" className={inputClass} value={lesson.endTime} onChange={event => setLesson(current => ({ ...current, endTime: event.target.value }))} />
            </div>
            <input className={inputClass} placeholder={t.topic} value={lesson.topic} onChange={event => setLesson(current => ({ ...current, topic: event.target.value }))} />
            <textarea className={inputClass} placeholder={t.homework} value={lesson.homeworkSummary} onChange={event => setLesson(current => ({ ...current, homeworkSummary: event.target.value }))} />
            <button disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A2744] px-4 py-3 font-bold text-white disabled:opacity-50">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{t.save}
            </button>
          </form>

          <form className="space-y-3 rounded-2xl border border-[#E2D9CB] p-5" onSubmit={event => { event.preventDefault(); void save('createAssignment', assignment, t.successAssignment) }}>
            <h2 className="flex items-center gap-2 text-lg font-black text-[#1A2744]"><ClipboardList className="h-5 w-5" />{t.addAssignment}</h2>
            <Dropdown
              value={assignment.classSubjectId}
              onChange={(value) => setAssignment(current => ({ ...current, classSubjectId: value }))}
              options={data.classSubjects.map(item => ({ value: item.id, label: `${item.className} — ${item.subject}` }))}
            />
            {data.classSubjects.length === 0 && (
              <input className={inputClass} placeholder="Класс, например 9А" value={assignment.className} onChange={event => setAssignment(current => ({ ...current, className: event.target.value }))} />
            )}
            <input className={inputClass} placeholder={t.title} value={assignment.title} onChange={event => setAssignment(current => ({ ...current, title: event.target.value }))} />
            <textarea className={inputClass} placeholder={t.description} value={assignment.description} onChange={event => setAssignment(current => ({ ...current, description: event.target.value }))} />
            <input aria-label={t.dueDate} type="date" className={inputClass} value={assignment.dueDate} onChange={event => setAssignment(current => ({ ...current, dueDate: event.target.value }))} />
            <button disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B6F47] px-4 py-3 font-bold text-white disabled:opacity-50">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{t.save}
            </button>
          </form>
        </section>
      )}

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-[#1A2744]"><CalendarDays className="h-5 w-5" />{t.lessons}</h2>
        {data.lessons.length === 0 ? <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm text-[#6B6860]">{t.noLessons}</p> : (
          <div className="space-y-2">
            {data.lessons.map(item => (
              <article key={item.id} className={`rounded-xl border border-[#E2D9CB] p-4 ${completedLessons[item.id] ? 'opacity-60' : 'bg-white'}`}>
                <div className="mb-3 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={Boolean(completedLessons[item.id])}
                    onChange={() => toggleLesson(item.id)}
                    aria-label={completedLessons[item.id] ? 'Отметить урок не выполненным' : 'Отметить урок выполненным'}
                    className="h-5 w-5 rounded accent-[#1A2744]"
                  />
                  <span className={`text-xs font-black uppercase ${completedLessons[item.id] ? 'text-green-700' : 'text-[#8B6F47]'}`}>
                    {completedLessons[item.id] ? 'Выполнено' : 'To Do'}
                  </span>
                </div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><div className="font-black text-[#1A2744]">{item.subject} · {item.className}</div><div className="mt-1 text-sm text-[#6B6860]">{item.topic}</div></div>
                  <div className="text-sm font-bold text-[#8B6F47]">{item.date} · {item.startTime}–{item.endTime}</div>
                </div>
                {item.homework && <div className="mt-3 rounded-lg bg-[#FAF8F5] px-3 py-2 text-sm text-[#6B6860]">{t.homework}: {item.homework}</div>}
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-[#1A2744]"><ClipboardCheck className="h-5 w-5" />{t.assignments}</h2>
        {data.assignments.length === 0 ? <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm text-[#6B6860]">{t.noAssignments}</p> : (
          <div className="space-y-2">
            {data.assignments.map(item => (
              <article key={item.id} className={`rounded-xl border border-[#E2D9CB] p-4 ${completedAssignments[item.id] ? 'opacity-60' : 'bg-white'}`}>
                <div className="mb-3 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={Boolean(completedAssignments[item.id])}
                    onChange={() => toggleAssignment(item.id)}
                    aria-label={completedAssignments[item.id] ? 'Вернуть домашнее задание в список' : 'Отметить домашнее задание выполненным'}
                    className="h-5 w-5 rounded accent-[#1A2744]"
                  />
                  <span className={`text-xs font-black uppercase ${completedAssignments[item.id] ? 'text-green-700' : 'text-[#8B6F47]'}`}>
                    {completedAssignments[item.id] ? 'Выполнено' : 'To Do'}
                  </span>
                </div>
                <div className="font-black text-[#1A2744]">{item.subject} · {item.className}: {item.title}</div>
                {item.description && <p className="mt-1 text-sm text-[#6B6860]">{item.description}</p>}
                {item.dueDate && <p className="mt-2 text-xs font-bold text-[#8B6F47]">{t.dueDate}: {item.dueDate}</p>}
                {data.role === 'student' && !item.submitted && (
                  <div className="mt-3 flex gap-2">
                    <input className={inputClass} placeholder={t.answer} value={answers[item.id] ?? ''} onChange={event => setAnswers(current => ({ ...current, [item.id]: event.target.value }))} />
                    <button disabled={saving} onClick={() => void submitAssignment(item.id)} className="rounded-xl bg-[#1A2744] px-4 font-bold text-white disabled:opacity-50">{t.submit}</button>
                  </div>
                )}
                {data.role === 'student' && item.submitted && <p className="mt-3 text-sm font-bold text-green-700">Сдано</p>}
              </article>
            ))}
          </div>
        )}
      </section>

      {data.role === 'student' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-[#1A2744]"><GraduationCap className="h-5 w-5" />{t.grades}</h2>
            {data.grades.length === 0 ? <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm text-[#6B6860]">{t.noGrades}</p> : (
              <div className="space-y-2">{data.grades.map(item => <div key={item.id} className="rounded-xl border border-[#E2D9CB] p-3"><div className="flex justify-between gap-3"><b className="text-[#1A2744]">{item.subject}</b><b className="text-[#8B6F47]">{item.value}</b></div>{item.studentName && <div className="mt-1 text-xs text-[#6B6860]">{item.studentName}</div>}{item.comment && <div className="mt-1 text-sm text-[#6B6860]">{item.comment}</div>}</div>)}</div>
            )}
          </section>
          <section>
            <h2 className="mb-3 text-xl font-black text-[#1A2744]">{t.attendance}</h2>
            {data.attendance.length === 0 ? <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm text-[#6B6860]">{t.noAttendance}</p> : (
              <div className="space-y-2">{data.attendance.map(item => <div key={item.id} className="rounded-xl border border-[#E2D9CB] p-3"><div className="flex justify-between gap-3"><b className="text-[#1A2744]">{item.status}</b><span className="text-sm text-[#8B6F47]">{item.date}</span></div>{item.studentName && <div className="mt-1 text-xs text-[#6B6860]">{item.studentName}</div>}{item.topic && <div className="mt-1 text-sm text-[#6B6860]">{item.topic}</div>}</div>)}</div>
            )}
          </section>
        </div>
      )}

      {data.role === 'student' && (
        <section>
          <h2 className="mb-3 text-xl font-black text-[#1A2744]">{t.submissions}</h2>
          {data.submissions.length === 0 ? <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm text-[#6B6860]">{t.noSubmissions}</p> : (
            <div className="space-y-2">{data.submissions.map(item => <div key={item.id} className="rounded-xl border border-[#E2D9CB] p-3"><div className="flex justify-between gap-3"><b className="text-[#1A2744]">{item.assignmentTitle}</b><span className="text-sm text-[#8B6F47]">{item.submittedAt}</span></div>{item.studentName && <div className="mt-1 text-xs text-[#6B6860]">{item.studentName}</div>}{item.answerText && <div className="mt-1 text-sm text-[#6B6860]">{item.answerText}</div>}</div>)}</div>
          )}
        </section>
      )}
    </div>
  )
}
