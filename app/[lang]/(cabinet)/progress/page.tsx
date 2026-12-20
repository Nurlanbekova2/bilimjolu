'use client'

import React, { useEffect, useState } from 'react'
import { Award, BarChart3, BookOpen, Star, Calendar, ChevronDown, Loader2, TrendingUp, TrendingDown, Minus, Target } from 'lucide-react'
import { useParams } from 'next/navigation'
import { pickText } from '@/lib/content'
import PointsHistory from '@/app/components/PointsHistory'
import { StudentNotice, fetchStudentData, type StudentDataReason } from '../StudentNotice'

interface GradeEntry { id: string; value: string; numeric: number | null; type: string; date: string; comment: string | null }
interface SubjectGrades { id: string; code: string; name: unknown; average: number | null; grades: GradeEntry[] }
interface Term { id: string; name: string }
interface Stats {
  totalGrades: number
  averageGrade: number
  excellentCount: number
  goodCount: number
  satisfactoryCount: number
  unsatisfactoryCount: number
}
interface GradesResponse { 
  className: string | null
  terms: Term[]
  currentTermId: string | null
  subjects: SubjectGrades[]
  stats?: Stats
}

const TYPE_LABEL: Record<string, string> = {
  current: 'Текущая', control: 'Контрольная', exam: 'Экзамен',
  homework: 'Домашняя', term: 'За четверть', year: 'Годовая',
}

const FINAL_LABEL = {
  term: { ru: 'Четверть', kg: 'Чейрек', en: 'Term' }, year: { ru: 'Год', kg: 'Жыл', en: 'Year' },
}

function getGradeColor(grade: number) {
  if (grade >= 4.5) return { color: '#16a34a', bg: '#ECFDF5', label: 'Отлично' }
  if (grade >= 3.5) return { color: '#3b82f6', bg: '#EFF6FF', label: 'Хорошо' }
  if (grade >= 2.5) return { color: '#f97316', bg: '#FFF7ED', label: 'Удовл.' }
  return { color: '#ef4444', bg: '#FEF2F2', label: 'Неуд.' }
}

function getTrend(grades: GradeEntry[]): 'up' | 'down' | 'stable' {
  if (grades.length < 2) return 'stable'
  const recent = grades.slice(0, Math.min(3, grades.length)).map(g => g.numeric).filter((n): n is number => n != null)
  const older = grades.slice(Math.min(3, grades.length)).map(g => g.numeric).filter((n): n is number => n != null)
  if (recent.length === 0 || older.length === 0) return 'stable'
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length
  const diff = recentAvg - olderAvg
  if (diff > 0.3) return 'up'
  if (diff < -0.3) return 'down'
  return 'stable'
}

export default function ProgressPage() {
  const params = useParams()
  const lang = (params?.lang as string) ?? 'ru'
  const [termId, setTermId] = useState<string | null>(null)
  const [data, setData] = useState<GradesResponse | null>(null)
  const [reason, setReason] = useState<StudentDataReason>(null)
  const [loadedFor, setLoadedFor] = useState<string | null>(null)

  const requestKey = termId ?? 'auto'
  const loading = loadedFor !== requestKey

  useEffect(() => {
    let ignore = false
    const url = termId === null ? '/api/student/grades?auto=1' : `/api/student/grades${termId ? `?termId=${termId}` : ''}`
    fetchStudentData<GradesResponse>(url).then(async ({ data, reason }) => {
      if (ignore) return
      if (termId === null && data?.currentTermId) {
        setTermId(data.currentTermId)
        return
      }
      setReason(reason)
      setData(data)
      setLoadedFor(requestKey)
    })
    return () => { ignore = true }
  }, [termId, requestKey])

  const subjects = data?.subjects ?? []
  const stats = data?.stats
  const allNums = subjects.flatMap(s => s.grades.map(g => g.numeric).filter((n): n is number => n != null))
  const avg = stats?.averageGrade ?? (allNums.length ? allNums.reduce((a, b) => a + b, 0) / allNums.length : null)
  const totalGrades = stats?.totalGrades ?? subjects.reduce((n, s) => n + s.grades.length, 0)
  const fives = stats?.excellentCount ?? allNums.filter(n => n >= 4.5).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F8FC] to-[#E8EAF6] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-[#17172F] mb-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
              <BarChart3 className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            Успеваемость
          </h1>
          <p className="text-slate-500 text-lg">{data?.className ? `${data.className} · Ваши оценки` : 'Ваши оценки по предметам'}</p>
        </div>

        {reason && reason !== 'no-class' ? (
          <StudentNotice reason={reason} />
        ) : (
          <>
            {/* Period selector */}
            <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-lg mb-6">
              <div className="flex items-center gap-4 flex-wrap">
                <Calendar className="w-5 h-5 text-[#334155]" />
                <span className="text-sm font-black text-[#334155] uppercase tracking-wide">Период:</span>
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <select
                    value={termId ?? ''}
                    onChange={(e) => setTermId(e.target.value)}
                    className="appearance-none w-full pl-4 pr-10 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border-2 border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155] focus:ring-2 focus:ring-[#334155]/20 transition-all"
                  >
                    <option value="">Весь учебный год</option>
                    {(data?.terms ?? []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
                {loading && <Loader2 className="w-5 h-5 animate-spin text-[#334155]" />}
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {avg != null && (() => {
                const style = getGradeColor(avg)
                return (
                  <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg hover:shadow-xl transition-all group">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110" style={{ background: style.bg }}>
                      <Award className="w-6 h-6" style={{ color: style.color }} strokeWidth={2.5} />
                    </div>
                    <div className="text-4xl font-black mb-1" style={{ color: style.color }}>{avg.toFixed(2)}</div>
                    <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">Средний балл</div>
                    <div className="text-xs font-semibold mt-1 px-2 py-1 rounded-lg inline-block" style={{ background: style.bg, color: style.color }}>
                      {style.label}
                    </div>
                  </div>
                )
              })()}
              
              <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg hover:shadow-xl transition-all group">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#334155] to-[#475569] flex items-center justify-center mb-3 transition-transform group-hover:scale-110">
                  <BarChart3 className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
                <div className="text-4xl font-black text-[#17172F] mb-1">{totalGrades}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">Всего оценок</div>
              </div>

              <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg hover:shadow-xl transition-all group">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#60a5fa] flex items-center justify-center mb-3 transition-transform group-hover:scale-110">
                  <BookOpen className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
                <div className="text-4xl font-black text-[#17172F] mb-1">{subjects.length}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">Предметов</div>
              </div>

              <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg hover:shadow-xl transition-all group">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#16a34a] to-[#22c55e] flex items-center justify-center mb-3 transition-transform group-hover:scale-110">
                  <Star className="w-6 h-6 text-white fill-white" strokeWidth={2.5} />
                </div>
                <div className="text-4xl font-black text-[#16a34a] mb-1">{fives}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">Отличных оценок</div>
              </div>
            </div>

            {reason === 'no-class' && (
              <div className="mb-6"><StudentNotice reason="no-class" /></div>
            )}

            {!loading && subjects.length === 0 && reason !== 'no-class' && (
              <div className="bg-white rounded-2xl border border-[#EEF0F8] p-20 text-center shadow-lg">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-slate-300" />
                </div>
                <div className="text-lg font-bold text-slate-400 mb-2">Оценок за этот период пока нет</div>
                <div className="text-sm text-slate-300">Начните выполнять задания, чтобы получить оценки</div>
              </div>
            )}

            {/* Subjects Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {subjects.map((s) => {
                const style = s.average != null ? getGradeColor(s.average) : { color: '#94a3b8', bg: '#F7F8FC', label: '—' }
                const trend = getTrend(s.grades)
                const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
                const trendColor = trend === 'up' ? '#16a34a' : trend === 'down' ? '#ef4444' : '#94a3b8'
                
                return (
                  <div key={s.id} className="bg-white rounded-2xl border-2 border-[#EEF0F8] shadow-lg hover:shadow-2xl hover:border-[#334155]/20 transition-all p-6 group">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex-1">
                        <h3 className="text-xl font-black text-[#17172F] mb-2 group-hover:text-[#334155] transition-colors">
                          {pickText(s.name, lang)}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-slate-400 font-bold">{s.grades.length} {s.grades.length === 1 ? 'оценка' : 'оценок'}</span>
                          <div className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-lg" style={{ background: `${trendColor}15`, color: trendColor }}>
                            <TrendIcon className="w-3 h-3" />
                            {trend === 'up' ? 'Растёт' : trend === 'down' ? 'Снижается' : 'Стабильно'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-5xl font-black mb-1 transition-transform group-hover:scale-110" style={{ color: style.color }}>
                          {s.average != null ? s.average.toFixed(1) : '—'}
                        </div>
                        <div className="text-xs text-slate-400 uppercase tracking-wide font-bold mb-1">средний</div>
                        {s.average != null && (
                          <div className="text-xs font-black px-3 py-1 rounded-lg inline-block" style={{ background: style.bg, color: style.color }}>
                            {style.label}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {s.grades.map(g => {
                        const gs = g.numeric != null ? getGradeColor(g.numeric) : { color: '#64748b', bg: '#F7F8FC' }
                        return (
                          <div key={g.id}
                            title={[TYPE_LABEL[g.type] ?? g.type, new Date(g.date).toLocaleDateString('ru-RU'), g.comment].filter(Boolean).join(' · ')}
                            className="relative flex flex-col items-center px-3 py-2 rounded-xl min-w-[52px] cursor-pointer hover:scale-110 transition-transform shadow-sm hover:shadow-md"
                            style={{ background: gs.bg, border: `2px solid ${gs.color}20` }}>
                            <span className="text-lg font-black leading-none" style={{ color: gs.color }}>{g.value}</span>
                            <span className="text-[9px] text-slate-400 mt-1 font-bold">
                              {g.type === 'term' || g.type === 'year' ? FINAL_LABEL[g.type][lang as 'ru'] ?? FINAL_LABEL[g.type].ru : new Date(g.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
            <PointsHistory lang={lang} />
          </>
        )}
      </div>
    </div>
  )
}
