'use client'

import React, { useState, useEffect } from 'react'
import { Calendar, Clock, MapPin, User, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react'
import { useParams } from 'next/navigation'
import { pickText } from '@/lib/content'
import { StudentNotice, fetchStudentData, type StudentDataReason } from '../StudentNotice'

/** Weekly lesson from the class schedule set in the admin panel (dayOfWeek: 1 = Mon … 7 = Sun) */
interface WeeklyLesson {
  id: string
  dayOfWeek: number
  startTime: string
  endTime: string
  subject: { code: string; name: unknown }
  teacher: string
  room: string
}

const DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
const FULL_DAYS = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getToday() {
  return toISO(new Date())
}

function parse(dateStr: string) {
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function addDays(dateStr: string, days: number) {
  const d = parse(dateStr)
  d.setDate(d.getDate() + days)
  return toISO(d)
}

function formatDate(dateStr: string) {
  return parse(dateStr).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

/** JS getDay() (0 = Sun) → our dayOfWeek (7 = Sun) */
function dayOfWeekOf(dateStr: string) {
  const d = parse(dateStr).getDay()
  return d === 0 ? 7 : d
}

function lessonsWord(n: number) {
  return n === 1 ? 'урок' : n >= 2 && n <= 4 ? 'урока' : 'уроков'
}

export default function SchedulePage() {
  const params = useParams()
  const lang = (params?.lang as string) ?? 'ru'
  // '' until the browser has loaded the data — "today" must be computed on the client, not at prerender
  const [selectedDate, setSelectedDate] = useState('')
  const [weekly, setWeekly] = useState<WeeklyLesson[] | null>(null)
  const [className, setClassName] = useState<string | null>(null)
  const [reason, setReason] = useState<StudentDataReason>(null)

  useEffect(() => {
    let ignore = false
    fetchStudentData<{ className: string | null; lessons: WeeklyLesson[] }>('/api/student/schedule')
      .then(({ data, reason }) => {
        if (ignore) return
        setReason(reason)
        setClassName(data?.className ?? null)
        setWeekly(data?.lessons ?? [])
        setSelectedDate(d => d || getToday())
      })
    return () => { ignore = true }
  }, [])

  if (weekly === null || !selectedDate) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
        <Clock className="w-8 h-8 animate-spin text-slate-600" />
      </div>
    )
  }

  const lessonsOn = (date: string) => weekly.filter(l => l.dayOfWeek === dayOfWeekOf(date))
  const todayLessons = lessonsOn(selectedDate)

  // Week (Mon–Sat) of the selected date
  const selDay = parse(selectedDate).getDay()
  const weekStart = addDays(selectedDate, selDay === 0 ? -6 : 1 - selDay)
  const weekDays = Array.from({ length: 6 }, (_, i) => addDays(weekStart, i))
  const hasSaturday = weekly.some(l => l.dayOfWeek === 6)
  const shownDays = hasSaturday ? weekDays : weekDays.slice(0, 5)

  const stats = {
    today: todayLessons.length,
    thisWeek: weekly.filter(l => l.dayOfWeek <= 6).length,
    subjects: new Set(weekly.map(l => l.subject.code)).size,
  }

  return (
    <div className="min-h-screen bg-[#F7F8FC] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#17172F] mb-2">Расписание</h1>
          <p className="text-slate-500">{className ? `Расписание занятий · ${className}` : 'Ваше расписание занятий'}</p>
        </div>

        {reason ? (
          <StudentNotice reason={reason} />
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: 'Уроков в выбранный день', value: stats.today, color: '#334155', bg: '#F1F5F9' },
                { label: 'Уроков на неделе', value: stats.thisWeek, color: '#3b82f6', bg: '#EFF6FF' },
                { label: 'Предметов', value: stats.subjects, color: '#f97316', bg: '#FFF7ED' },
              ].map(({ label, value, color, bg }) => (
                <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
                    <BookOpen className="w-4 h-4" style={{ color }} />
                  </div>
                  <div className="text-2xl font-black text-[#17172F]">{value}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            {/* Week selector */}
            <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-4 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-black text-[#17172F] uppercase tracking-wide">Неделя</h2>
                <div className="flex items-center gap-2">
                  <button onClick={() => setSelectedDate(addDays(selectedDate, -7))} className="p-2 rounded-xl hover:bg-[#F7F8FC] transition-colors">
                    <ChevronLeft className="w-4 h-4 text-slate-400" />
                  </button>
                  <button onClick={() => setSelectedDate(getToday())}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F7F8FC] text-slate-600 hover:bg-[#EEF0F8] transition-colors">
                    Сегодня
                  </button>
                  <button onClick={() => setSelectedDate(addDays(selectedDate, 7))} className="p-2 rounded-xl hover:bg-[#F7F8FC] transition-colors">
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>

              <div className={`grid gap-1.5 sm:gap-2 ${hasSaturday ? 'grid-cols-6' : 'grid-cols-5'}`}>
                {shownDays.map((date) => {
                  const d = parse(date)
                  const isSelected = date === selectedDate
                  const isToday = date === getToday()
                  const dayLessons = lessonsOn(date).length
                  return (
                    <button
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      className={`min-w-0 px-1 py-3 sm:p-3 rounded-xl transition-all ${
                        isSelected
                          ? 'bg-[#334155] text-white shadow-lg shadow-slate-200'
                          : isToday
                          ? 'bg-[#F1F5F9] text-[#334155] border border-[#334155]/20'
                          : 'bg-[#F7F8FC] text-slate-600 hover:bg-[#EEF0F8]'
                      }`}
                    >
                      <div className="text-xs font-bold opacity-70 mb-1">{DAYS[d.getDay()]}</div>
                      <div className="text-lg sm:text-xl font-black">{d.getDate()}</div>
                      {dayLessons > 0 && (
                        <div className={`text-xs mt-1 ${isSelected ? 'opacity-80' : 'opacity-50'}`}>
                          {dayLessons} <span className="hidden sm:inline">{lessonsWord(dayLessons)}</span><span className="sm:hidden">ур.</span>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Selected day info */}
            <div className="bg-gradient-to-br from-[#334155] to-[#64748b] rounded-2xl p-5 mb-6 text-white shadow-lg">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 opacity-80" />
                <div>
                  <div className="font-black text-lg">
                    {`${FULL_DAYS[parse(selectedDate).getDay()]}, ${formatDate(selectedDate)}`}
                  </div>
                  <div className="text-sm opacity-80">
                    {todayLessons.length} {lessonsWord(todayLessons.length)} по расписанию
                  </div>
                </div>
              </div>
            </div>

            {/* Lessons list */}
            {weekly.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
                <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <div className="text-sm font-semibold">Расписание вашего класса ещё не заполнено</div>
              </div>
            ) : todayLessons.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
                <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <div className="text-sm font-semibold">На этот день уроков нет</div>
              </div>
            ) : (
              <div className="space-y-3">
                {todayLessons.map((lesson, index) => (
                  <div key={lesson.id} className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm hover:shadow-md transition-all p-5">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] flex items-center justify-center">
                          <span className="text-xl font-black text-[#334155]">{index + 1}</span>
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-x-3 mb-2">
                          <h3 className="text-lg font-black text-[#17172F] mb-1">{pickText(lesson.subject.name, lang)}</h3>
                          <div className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#17172F]">
                            <Clock className="w-3.5 h-3.5" />
                            {lesson.startTime} - {lesson.endTime}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm">
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <User className="w-3.5 h-3.5" />
                            {lesson.teacher}
                          </div>
                          {lesson.room && (
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <MapPin className="w-3.5 h-3.5" />
                              Кабинет {lesson.room}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
