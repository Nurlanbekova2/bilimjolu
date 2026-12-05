'use client'

import React, { useEffect, useState } from 'react'
import { Award, BarChart3, BookOpen, Star, Calendar, ChevronDown, Loader2 } from 'lucide-react'
import { useParams } from 'next/navigation'
import { pickText } from '@/lib/content'
import { StudentNotice, fetchStudentData, type StudentDataReason } from '../StudentNotice'

interface GradeEntry { id: string; value: string; numeric: number | null; type: string; date: string; comment: string | null }
interface SubjectGrades { id: string; code: string; name: unknown; average: number | null; grades: GradeEntry[] }
interface Term { id: string; name: string }
interface GradesResponse { className: string | null; terms: Term[]; currentTermId: string | null; subjects: SubjectGrades[] }

const TYPE_LABEL: Record<string, string> = {
  current: 'Текущая', control: 'Контрольная', exam: 'Экзамен',
  homework: 'Домашняя', term: 'За четверть', year: 'Годовая',
}

function getGradeColor(grade: number) {
  if (grade >= 4.5) return { color: '#16a34a', bg: '#ECFDF5' }
  if (grade >= 3.5) return { color: '#3b82f6', bg: '#EFF6FF' }
  if (grade >= 2.5) return { color: '#f97316', bg: '#FFF7ED' }
  return { color: '#ef4444', bg: '#FEF2F2' }
}

export default function ProgressPage() {
  const params = useParams()
  const lang = (params?.lang as string) ?? 'ru'
  const [termId, setTermId] = useState<string | null>(null) // null = ещё не выбрана (берём текущую)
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
      // Первая загрузка: сразу переключаемся на текущую четверть, если она есть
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
  const allNums = subjects.flatMap(s => s.grades.map(g => g.numeric).filter((n): n is number => n != null))
  const avg = allNums.length ? allNums.reduce((a, b) => a + b, 0) / allNums.length : null
  const totalGrades = subjects.reduce((n, s) => n + s.grades.length, 0)
  const fives = allNums.filter(n => n >= 5).length

  return (
    <div className="min-h-screen bg-[#F7F8FC] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#17172F] mb-2">Успеваемость</h1>
          <p className="text-slate-500">{data?.className ? `Ваши оценки · ${data.className}` : 'Ваши оценки по предметам'}</p>
        </div>

        {reason && reason !== 'no-class' ? (
          <StudentNotice reason={reason} />
        ) : (
          <>
            {/* Period selector */}
            <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm mb-6">
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Период:</span>
                <div className="relative">
                  <select
                    value={termId ?? ''}
                    onChange={(e) => setTermId(e.target.value)}
                    className="appearance-none pl-3 pr-8 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[180px]"
                  >
                    <option value="">Весь учебный год</option>
                    {(data?.terms ?? []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                </div>
                {loading && <Loader2 className="w-4 h-4 animate-spin text-slate-300" />}
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Средний балл', value: avg != null ? avg.toFixed(2) : '—', icon: Award, ...(avg != null ? getGradeColor(avg) : { color: '#94a3b8', bg: '#F7F8FC' }) },
                { label: 'Оценок', value: totalGrades, icon: BarChart3, color: '#334155', bg: '#F1F5F9' },
                { label: 'Предметов', value: subjects.length, icon: BookOpen, color: '#3b82f6', bg: '#EFF6FF' },
                { label: 'Пятёрок', value: fives, icon: Star, color: '#16a34a', bg: '#ECFDF5' },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
                    <Icon className="w-4 h-4" style={{ color }} />
                  </div>
                  <div className="text-2xl font-black text-[#17172F]">{value}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            {reason === 'no-class' && (
              <div className="mb-6"><StudentNotice reason="no-class" /></div>
            )}

            {!loading && subjects.length === 0 && reason !== 'no-class' && (
              <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
                <BarChart3 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <div className="text-sm font-semibold">Оценок за этот период пока нет</div>
              </div>
            )}

            {/* Subjects Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {subjects.map((s) => {
                const style = s.average != null ? getGradeColor(s.average) : { color: '#94a3b8', bg: '#F7F8FC' }
                return (
                  <div key={s.id} className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm hover:shadow-md transition-all p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-black text-[#17172F] mb-1">{pickText(s.name, lang)}</h3>
                        <div className="text-xs text-slate-400">{s.grades.length} {s.grades.length === 1 ? 'оценка' : 'оценок'}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-black mb-1" style={{ color: style.color }}>
                          {s.average != null ? s.average.toFixed(1) : '—'}
                        </div>
                        <div className="text-xs text-slate-400">средний балл</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {s.grades.map(g => {
                        const gs = g.numeric != null ? getGradeColor(g.numeric) : { color: '#64748b', bg: '#F7F8FC' }
                        return (
                          <div key={g.id}
                            title={[TYPE_LABEL[g.type] ?? g.type, new Date(g.date).toLocaleDateString('ru-RU'), g.comment].filter(Boolean).join(' · ')}
                            className="flex flex-col items-center px-2.5 py-1.5 rounded-xl min-w-[44px]"
                            style={{ background: gs.bg }}>
                            <span className="text-base font-black leading-none" style={{ color: gs.color }}>{g.value}</span>
                            <span className="text-[9px] text-slate-400 mt-1">
                              {new Date(g.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
