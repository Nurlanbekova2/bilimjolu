'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  BookOpen, ClipboardList, Star, Calendar,
  CheckCircle2, Clock, AlertCircle, ChevronRight,
  TrendingUp, FileText, Award
} from 'lucide-react'
import type { SubjectConfig } from '@/lib/subject-config'
import type { Locale } from '@/app/i18n/config'

/* ── Types ──────────────────────────────────────────────────────────────── */
export interface SubjectLesson {
  id: string
  date: string
  startTime: string
  endTime: string
  topic: string
  homework: string
  status: string
}

export interface SubjectAssignment {
  id: string
  title: string
  description: string
  dueDate: string
  submitted: boolean
}

export interface SubjectGrade {
  id: string
  value: string
  comment: string
  date: string
}

export interface SubjectAttendance {
  id: string
  date: string
  status: string
  topic: string
  lateMinutes: number | null
}

export interface SubjectContentData {
  lessons: SubjectLesson[]
  assignments: SubjectAssignment[]
  grades: SubjectGrade[]
  attendance: SubjectAttendance[]
}

/* ── Localised copy ─────────────────────────────────────────────────────── */
const COPY = {
  ru: {
    tabs: { lessons: 'Уроки', assignments: 'Задания', grades: 'Оценки', attendance: 'Посещаемость' },
    noLessons: 'Уроков пока нет.',
    noAssignments: 'Заданий пока нет.',
    noGrades: 'Оценок пока нет.',
    noAttendance: 'Данных о посещаемости нет.',
    homework: 'Д/З:',
    due: 'Сдать до',
    submitted: 'Сдано',
    pending: 'Не сдано',
    statusMap: { present: 'Присутствовал', absent: 'Отсутствовал', late: 'Опоздал', excused: 'Уважительная' },
    lessonStatus: { planned: 'Запланирован', conducted: 'Проведён', cancelled: 'Отменён' },
    late: 'мин. опоздание',
    avgGrade: 'Средняя оценка',
    totalLessons: 'Всего уроков',
    attendance_rate: 'Посещаемость',
    pending_assignments: 'Несданных',
  },
  kg: {
    tabs: { lessons: 'Сабактар', assignments: 'Тапшырмалар', grades: 'Баалар', attendance: 'Катышуу' },
    noLessons: 'Сабактар азырынча жок.',
    noAssignments: 'Тапшырмалар азырынча жок.',
    noGrades: 'Баалар азырынча жок.',
    noAttendance: 'Катышуу маалыматы жок.',
    homework: 'Үй т.:',
    due: 'Мөөнөт',
    submitted: 'Тапшырылды',
    pending: 'Тапшырылган жок',
    statusMap: { present: 'Катышты', absent: 'Катышкан жок', late: 'Кечигип келди', excused: 'Дурустурулган' },
    lessonStatus: { planned: 'Пландалган', conducted: 'Өттү', cancelled: 'Жокко чыгарылды' },
    late: 'мин. кечигүү',
    avgGrade: 'Орточо баа',
    totalLessons: 'Жалпы сабак',
    attendance_rate: 'Катышуу',
    pending_assignments: 'Тапшырылбаган',
  },
  en: {
    tabs: { lessons: 'Lessons', assignments: 'Assignments', grades: 'Grades', attendance: 'Attendance' },
    noLessons: 'No lessons yet.',
    noAssignments: 'No assignments yet.',
    noGrades: 'No grades yet.',
    noAttendance: 'No attendance data.',
    homework: 'HW:',
    due: 'Due',
    submitted: 'Submitted',
    pending: 'Pending',
    statusMap: { present: 'Present', absent: 'Absent', late: 'Late', excused: 'Excused' },
    lessonStatus: { planned: 'Planned', conducted: 'Conducted', cancelled: 'Cancelled' },
    late: 'min late',
    avgGrade: 'Avg. grade',
    totalLessons: 'Total lessons',
    attendance_rate: 'Attendance',
    pending_assignments: 'Pending',
  },
}

type Tab = 'lessons' | 'assignments' | 'grades' | 'attendance'

/* ── Helper: status badge ───────────────────────────────────────────────── */
function StatusDot({ status, primary }: { status: string; primary: string }) {
  const map: Record<string, string> = {
    present: '#25B987', conducted: '#25B987', submitted: '#25B987',
    absent: '#F25B5B', cancelled: '#F25B5B',
    late: '#F5A742',
    planned: '#5B8DEF', pending: '#5B8DEF', excused: '#5B8DEF',
  }
  const color = map[status] ?? primary
  return (
    <span className="inline-block w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
  )
}

/* ── Summary stat strip ─────────────────────────────────────────────────── */
function StatStrip({
  config, lessons, grades, assignments, attendance, copy
}: {
  config: SubjectConfig
  lessons: SubjectLesson[]
  grades: SubjectGrade[]
  assignments: SubjectAssignment[]
  attendance: SubjectAttendance[]
  copy: typeof COPY['ru']
}) {
  const { primary, secondary, bg } = config.colors

  const nums = grades.map(g => parseFloat(g.value)).filter(n => !isNaN(n))
  const avg = nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1) : '—'

  const totalAtt = attendance.length
  const present = attendance.filter(a => a.status === 'present' || a.status === 'late').length
  const attRate = totalAtt ? Math.round((present / totalAtt) * 100) : null

  const pendingCount = assignments.filter(a => !a.submitted).length

  const stats = [
    { label: copy.avgGrade,          value: avg,                              icon: Star },
    { label: copy.totalLessons,      value: String(lessons.length),           icon: BookOpen },
    { label: copy.attendance_rate,   value: attRate != null ? `${attRate}%` : '—', icon: TrendingUp },
    { label: copy.pending_assignments, value: String(pendingCount),           icon: FileText },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {stats.map(({ label, value, icon: Icon }, i) => (
        <div
          key={label}
          className="rounded-xl p-4 border reveal"
          style={{
            background: i === 0 ? `linear-gradient(135deg, ${primary}14, ${secondary}08)` : 'white',
            borderColor: i === 0 ? `${primary}30` : '#EEF0F8',
            animationDelay: `${i * 80}ms`,
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Icon className="w-3.5 h-3.5" style={{ color: primary }} strokeWidth={2} />
            <span className="text-xs text-slate-400 font-medium">{label}</span>
          </div>
          <div className="text-xl font-black" style={{ color: i === 0 ? primary : '#17172F' }}>
            {value}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Lessons tab ────────────────────────────────────────────────────────── */
function LessonsTab({ lessons, config, copy }: {
  lessons: SubjectLesson[]
  config: SubjectConfig
  copy: typeof COPY['ru']
}) {
  const { primary, secondary } = config.colors

  if (!lessons.length) return (
    <EmptyState icon="📅" text={copy.noLessons} />
  )

  return (
    <div className="space-y-3">
      {lessons.map((lesson, i) => {
        const statusLabel = copy.lessonStatus[lesson.status as keyof typeof copy.lessonStatus] ?? lesson.status
        return (
          <div
            key={lesson.id}
            className="reveal rounded-xl border bg-white p-4 hover:shadow-md transition-shadow duration-200"
            style={{ borderColor: `${primary}20`, animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-start gap-3">
              {/* Date badge */}
              <div
                className="flex-shrink-0 w-12 text-center rounded-lg py-1.5 text-xs font-bold"
                style={{ background: `${primary}14`, color: primary }}
              >
                <div className="text-base font-black leading-none">{lesson.date.slice(8)}</div>
                <div className="uppercase tracking-wide opacity-70">
                  {new Date(lesson.date).toLocaleString('default', { month: 'short' })}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <StatusDot status={lesson.status} primary={primary} />
                  <span className="text-xs font-semibold text-slate-400">{statusLabel}</span>
                  {lesson.startTime && (
                    <span className="text-xs text-slate-300 ml-auto flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {lesson.startTime}
                      {lesson.endTime && `–${lesson.endTime}`}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#17172F] leading-snug">
                  {lesson.topic || <span className="text-slate-300 italic">—</span>}
                </p>
                {lesson.homework && (
                  <p className="text-xs text-slate-500 mt-1 leading-snug">
                    <span className="font-bold" style={{ color: secondary }}>{copy.homework}</span>{' '}
                    {lesson.homework}
                  </p>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ── Assignments tab ────────────────────────────────────────────────────── */
function AssignmentsTab({ assignments, config, copy }: {
  assignments: SubjectAssignment[]
  config: SubjectConfig
  copy: typeof COPY['ru']
}) {
  const { primary } = config.colors

  if (!assignments.length) return <EmptyState icon="📋" text={copy.noAssignments} />

  return (
    <div className="space-y-3">
      {assignments.map((asgn, i) => (
        <div
          key={asgn.id}
          className="reveal rounded-xl border bg-white p-4 hover:shadow-md transition-shadow duration-200"
          style={{ borderColor: asgn.submitted ? '#25B98730' : `${primary}20`, animationDelay: `${i * 60}ms` }}
        >
          <div className="flex items-start gap-3">
            <div
              className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: asgn.submitted ? '#25B98720' : `${primary}14` }}
            >
              {asgn.submitted
                ? <CheckCircle2 className="w-4 h-4 text-[#25B987]" strokeWidth={2.5} />
                : <ClipboardList className="w-4 h-4" style={{ color: primary }} strokeWidth={2} />
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[#17172F] leading-tight">{asgn.title}</span>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: asgn.submitted ? '#25B98720' : `${primary}14`,
                    color: asgn.submitted ? '#25B987' : primary,
                  }}
                >
                  {asgn.submitted ? copy.submitted : copy.pending}
                </span>
              </div>
              {asgn.description && (
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-snug">{asgn.description}</p>
              )}
              {asgn.dueDate && (
                <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {copy.due}: {asgn.dueDate}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Grades tab ─────────────────────────────────────────────────────────── */
function GradesTab({ grades, config, copy }: {
  grades: SubjectGrade[]
  config: SubjectConfig
  copy: typeof COPY['ru']
}) {
  const { primary } = config.colors

  if (!grades.length) return <EmptyState icon="⭐" text={copy.noGrades} />

  // Grade bar: assume 1–5 scale
  function gradeColor(val: number) {
    if (val >= 4.5) return '#25B987'
    if (val >= 3.5) return '#5B8DEF'
    if (val >= 2.5) return '#F5A742'
    return '#F25B5B'
  }

  return (
    <div className="space-y-3">
      {grades.map((grade, i) => {
        const num = parseFloat(grade.value)
        const hasNum = !isNaN(num)
        const pct = hasNum ? Math.min(100, (num / 5) * 100) : null
        const color = hasNum ? gradeColor(num) : primary

        return (
          <div
            key={grade.id}
            className="reveal rounded-xl border bg-white p-4 hover:shadow-md transition-shadow duration-200"
            style={{ borderColor: `${color}25`, animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center gap-4">
              {/* Grade badge */}
              <div
                className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black shadow-sm"
                style={{ background: `${color}18`, color }}
              >
                {grade.value}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <Award className="w-3.5 h-3.5 text-slate-400" strokeWidth={2} />
                  <span className="text-xs text-slate-400">{grade.date}</span>
                </div>
                {/* Progress bar */}
                {pct != null && (
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: color, animationDelay: `${i * 100 + 300}ms` }}
                    />
                  </div>
                )}
                {grade.comment && (
                  <p className="text-xs text-slate-500 mt-1.5 leading-snug line-clamp-2">{grade.comment}</p>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ── Attendance tab ─────────────────────────────────────────────────────── */
function AttendanceTab({ attendance, config, copy }: {
  attendance: SubjectAttendance[]
  config: SubjectConfig
  copy: typeof COPY['ru']
}) {
  const { primary } = config.colors

  if (!attendance.length) return <EmptyState icon="📊" text={copy.noAttendance} />

  return (
    <div className="space-y-2">
      {attendance.map((rec, i) => {
        const statusLabel = copy.statusMap[rec.status as keyof typeof copy.statusMap] ?? rec.status
        return (
          <div
            key={rec.id}
            className="reveal flex items-center gap-3 rounded-xl border bg-white px-4 py-3 hover:shadow-sm transition-shadow"
            style={{ borderColor: `${primary}15`, animationDelay: `${i * 50}ms` }}
          >
            <StatusDot status={rec.status} primary={primary} />
            <span className="text-sm font-bold text-[#17172F] w-20 flex-shrink-0">{rec.date}</span>
            <span className="text-xs font-semibold text-slate-500 flex-1 truncate">{rec.topic || '—'}</span>
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
              style={{
                background: rec.status === 'present' ? '#25B98718'
                  : rec.status === 'absent' ? '#F25B5B18'
                  : rec.status === 'late' ? '#F5A74218' : `${primary}14`,
                color: rec.status === 'present' ? '#25B987'
                  : rec.status === 'absent' ? '#F25B5B'
                  : rec.status === 'late' ? '#F5A742' : primary,
              }}
            >
              {statusLabel}
              {rec.lateMinutes ? ` (+${rec.lateMinutes} ${copy.late})` : ''}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/* ── Empty state ────────────────────────────────────────────────────────── */
function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="rounded-xl border border-[#EEF0F8] bg-white p-10 text-center">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="text-sm text-slate-400">{text}</p>
    </div>
  )
}

/* ── Main exported component ────────────────────────────────────────────── */
interface SubjectContentProps {
  config: SubjectConfig
  data: SubjectContentData
  locale: Locale
}

export function SubjectContent({ config, data, locale }: SubjectContentProps) {
  const copy = COPY[locale]
  const { primary, secondary } = config.colors
  const [activeTab, setActiveTab] = useState<Tab>('lessons')
  const containerRef = useRef<HTMLDivElement>(null)

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'lessons',     label: copy.tabs.lessons,     count: data.lessons.length },
    { key: 'assignments', label: copy.tabs.assignments, count: data.assignments.length },
    { key: 'grades',      label: copy.tabs.grades,      count: data.grades.length },
    { key: 'attendance',  label: copy.tabs.attendance,  count: data.attendance.length },
  ]

  // Re-trigger reveal on tab switch
  useEffect(() => {
    const els = containerRef.current?.querySelectorAll<HTMLElement>('.reveal')
    if (!els) return
    els.forEach(el => el.classList.remove('in-view'))
    const timer = setTimeout(() => {
      els.forEach((el, i) => setTimeout(() => el.classList.add('in-view'), i * 55))
    }, 20)
    return () => clearTimeout(timer)
  }, [activeTab])

  return (
    <div>
      {/* Summary strip */}
      <StatStrip
        config={config}
        lessons={data.lessons}
        grades={data.grades}
        assignments={data.assignments}
        attendance={data.attendance}
        copy={copy}
      />

      {/* Tab bar */}
      <div className="flex gap-1 mb-5 bg-white rounded-xl border border-[#EEF0F8] p-1 overflow-x-auto">
        {tabs.map(tab => {
          const isActive = tab.key === activeTab
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-200 flex-1 justify-center"
              style={isActive
                ? { background: `linear-gradient(135deg, ${primary}18, ${secondary}10)`, color: primary }
                : { color: '#94A3B8' }
              }
            >
              {tab.label}
              {tab.count > 0 && (
                <span
                  className="text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center"
                  style={isActive
                    ? { background: primary, color: 'white' }
                    : { background: '#F1F5F9', color: '#94A3B8' }
                  }
                >
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      <div ref={containerRef}>
        {activeTab === 'lessons' && (
          <LessonsTab lessons={data.lessons} config={config} copy={copy} />
        )}
        {activeTab === 'assignments' && (
          <AssignmentsTab assignments={data.assignments} config={config} copy={copy} />
        )}
        {activeTab === 'grades' && (
          <GradesTab grades={data.grades} config={config} copy={copy} />
        )}
        {activeTab === 'attendance' && (
          <AttendanceTab attendance={data.attendance} config={config} copy={copy} />
        )}
      </div>
    </div>
  )
}
