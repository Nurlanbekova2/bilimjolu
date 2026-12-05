'use client'

import React, { useEffect, useState } from 'react'
import { 
  Trophy, Star, TrendingUp, Calendar, BookOpen, AlertCircle,
  Loader2, Award, CheckCircle, Clock, FileText, BookCheck,
} from 'lucide-react'
import { BadgeIcon } from '@/components/BadgeIcon'

interface StudentDashboardData {
  student: {
    name: string
    className: string | null
    gradeLevel: number | null
    studentCode: string | null
  }
  badges: Array<{
    id: string
    name: { ru: string; kg?: string; en?: string }
    description: { ru: string; kg?: string; en?: string } | null
    icon: string
    color: string
    awardedAt: string
    note: string | null
  }>
  grades: {
    recent: Array<{
      subject: { ru: string }
      term: string
      value: string
      numericValue: number | null
      comment: string | null
      gradedAt: string
    }>
    average: number
    total: number
  }
  behaviorNotes: Array<{
    category: string
    title: string
    description: string | null
    createdAt: string
  }>
  schedule: Array<{
    dayOfWeek: number
    subjectName: { ru: string }
    teacherName: string
    startTime: string
    endTime: string
    room: string
  }>
  regulations: Array<{
    title: string
    description: string
    category: string
    severity: 'info' | 'warning' | 'critical'
  }>
}

const DAYS_OF_WEEK = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье']

export default function StudentDashboardPage() {
  const [data, setData] = useState<StudentDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'grades' | 'schedule' | 'rules'>('overview')

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const res = await fetch('/api/student/dashboard')
      const result = await res.json()
      
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Error fetching student dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#334155]" />
          <p className="text-sm text-slate-500">Загрузка...</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-slate-400" />
          <p className="text-sm text-slate-500">Данные не найдены</p>
        </div>
      </div>
    )
  }

  const performanceLevel = 
    data.grades.average >= 4.5 ? { label: 'Отлично', color: '#16a34a', bg: '#F0FDF4' } :
    data.grades.average >= 3.5 ? { label: 'Хорошо', color: '#3b82f6', bg: '#EFF6FF' } :
    data.grades.average >= 3 ? { label: 'Удовл.', color: '#f59e0b', bg: '#FFFBEB' } :
    { label: 'Неудовл.', color: '#ef4444', bg: '#FEF2F2' }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F8FC] to-[#EEF0F8] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Шапка */}
        <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-lg p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-black text-[#17172F]">👋 Привет, {data.student.name.split(' ')[0]}!</h1>
              <p className="text-sm text-slate-500 mt-1">
                {data.student.className || 'Класс не назначен'} 
                {data.student.studentCode && ` • Код: ${data.student.studentCode}`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs text-slate-400">Средний балл</div>
                <div className="text-2xl font-black text-[#17172F]">
                  {data.grades.average.toFixed(2)}
                </div>
              </div>
              <div 
                className="px-4 py-2 rounded-xl text-sm font-bold"
                style={{ background: performanceLevel.bg, color: performanceLevel.color }}
              >
                {performanceLevel.label}
              </div>
            </div>
          </div>
        </div>

        {/* Вкладки */}
        <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-1.5 inline-flex gap-1">
          {[
            { id: 'overview', label: 'Обзор', icon: Star },
            { id: 'grades', label: 'Оценки', icon: TrendingUp },
            { id: 'schedule', label: 'Расписание', icon: Calendar },
            { id: 'rules', label: 'Правила', icon: BookCheck },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === id
                  ? 'bg-[#334155] text-white'
                  : 'text-slate-500 hover:text-[#334155] hover:bg-[#F7F8FC]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Контент */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Мои достижения */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Trophy className="w-5 h-5 text-[#f59e0b]" />
                  <h2 className="text-lg font-black text-[#17172F]">Мои достижения</h2>
                  <span className="ml-auto text-xs font-bold px-2 py-1 rounded-lg bg-[#f59e0b]/10 text-[#f59e0b]">
                    {data.badges.length}
                  </span>
                </div>

                {data.badges.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">У тебя пока нет значков</p>
                    <p className="text-xs mt-1">Продолжай хорошо учиться!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {data.badges.map(badge => (
                      <div
                        key={badge.id}
                        className="relative group bg-gradient-to-br from-white to-[#F7F8FC] rounded-xl border border-[#EEF0F8] p-4 hover:shadow-lg transition-all"
                      >
                        <div
                          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
                          style={{ background: `${badge.color}18` }}
                        >
                          <BadgeIcon icon={badge.icon} className="w-8 h-8" style={{ color: badge.color }} />
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-bold text-[#17172F] line-clamp-1">
                            {badge.name.ru}
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            {new Date(badge.awardedAt).toLocaleDateString('ru-RU')}
                          </div>
                          {badge.note && (
                            <div className="text-xs text-slate-500 mt-2 line-clamp-2">
                              {badge.note}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Последние оценки */}
              <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-[#3b82f6]" />
                  <h2 className="text-lg font-black text-[#17172F]">Последние оценки</h2>
                </div>

                {data.grades.recent.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Оценок пока нет</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {data.grades.recent.slice(0, 5).map((grade, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F7F8FC]"
                      >
                        <div className="flex-1">
                          <div className="text-sm font-bold text-[#17172F]">
                            {grade.subject.ru}
                          </div>
                          <div className="text-xs text-slate-400">
                            {grade.term} • {new Date(grade.gradedAt).toLocaleDateString('ru-RU')}
                          </div>
                        </div>
                        <div
                          className="text-2xl font-black px-3 py-1 rounded-xl"
                          style={{
                            background: (grade.numericValue || 0) >= 4 ? '#F0FDF4' : '#FEF2F2',
                            color: (grade.numericValue || 0) >= 4 ? '#16a34a' : '#ef4444'
                          }}
                        >
                          {grade.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Правая колонка */}
            <div className="space-y-6">
              {/* Статистика */}
              <div className="bg-gradient-to-br from-[#334155] to-[#1e293b] rounded-2xl p-6 text-white">
                <h3 className="text-sm font-black mb-4">Моя статистика</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/70">Всего оценок</span>
                    <span className="text-lg font-black">{data.grades.total}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/70">Значков</span>
                    <span className="text-lg font-black">{data.badges.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/70">Класс</span>
                    <span className="text-lg font-black">{data.student.className || '—'}</span>
                  </div>
                </div>
              </div>

              {/* Замечания */}
              {data.behaviorNotes.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-[#f59e0b]" />
                    <h3 className="text-sm font-black text-[#17172F]">Замечания</h3>
                  </div>
                  <div className="space-y-2">
                    {data.behaviorNotes.map((note, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-[#F7F8FC]">
                        <div className="text-sm font-bold text-[#17172F]">{note.title}</div>
                        {note.description && (
                          <div className="text-xs text-slate-500 mt-1">{note.description}</div>
                        )}
                        <div className="text-xs text-slate-400 mt-2">
                          {new Date(note.createdAt).toLocaleDateString('ru-RU')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'grades' && (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-6">
            <h2 className="text-lg font-black text-[#17172F] mb-4">Все оценки</h2>
            {/* Здесь будет полный список оценок */}
            <p className="text-sm text-slate-500">Раздел в разработке</p>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-6">
            <h2 className="text-lg font-black text-[#17172F] mb-4">Расписание уроков</h2>
            {data.schedule.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Расписание пока не составлено</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(
                  data.schedule.reduce((acc, lesson) => {
                    const day = DAYS_OF_WEEK[lesson.dayOfWeek - 1]
                    if (!acc[day]) acc[day] = []
                    acc[day].push(lesson)
                    return acc
                  }, {} as Record<string, typeof data.schedule>)
                ).map(([day, lessons]) => (
                  <div key={day} className="bg-[#F7F8FC] rounded-xl p-4">
                    <h3 className="text-sm font-black text-[#17172F] mb-3">{day}</h3>
                    <div className="space-y-2">
                      {lessons.map((lesson, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-500">
                              {lesson.startTime} - {lesson.endTime}
                            </span>
                            <span className="text-xs text-slate-400">{lesson.room}</span>
                          </div>
                          <div className="text-sm font-bold text-[#17172F]">
                            {lesson.subjectName.ru}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {lesson.teacherName}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-6">
            <h2 className="text-lg font-black text-[#17172F] mb-4">Правила школы</h2>
            {data.regulations.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <BookCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Правил пока нет</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.regulations.map((rule, idx) => {
                  const severityConfig = {
                    info: { icon: FileText, color: '#3b82f6', bg: '#EFF6FF' },
                    warning: { icon: AlertCircle, color: '#f59e0b', bg: '#FFFBEB' },
                    critical: { icon: AlertCircle, color: '#ef4444', bg: '#FEF2F2' },
                  }[rule.severity]

                  const SevIcon = severityConfig.icon

                  return (
                    <div key={idx} className="flex items-start gap-4 p-4 rounded-xl" style={{ background: severityConfig.bg }}>
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${severityConfig.color}22` }}
                      >
                        <SevIcon className="w-5 h-5" style={{ color: severityConfig.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-bold text-[#17172F] mb-1">
                          {rule.title}
                        </div>
                        <div className="text-sm text-slate-600">
                          {rule.description}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
