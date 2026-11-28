'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { BarChart3, RefreshCw, Loader2, ChevronDown } from 'lucide-react'

interface GradeItem {
  id: string; gradeType: string; valueDisplay: string; numericValue: number | null;
  weight: number; comment: string | null; createdAt: string;
  student: { id: string; name: string; studentCode: string };
  subject: string; class: { id: string; name: string };
  term: { id: string; name: string } | null;
}

const TYPE_LABEL: Record<string, string> = {
  current: 'Текущая', control: 'Контрольная', exam: 'Экзамен',
  term: 'Четверть', year: 'Годовая', homework: 'Домашняя',
}

export default function GradesPage() {
  const [grades, setGrades]       = useState<GradeItem[]>([])
  const [loading, setLoading]     = useState(true)
  const [filterType, setFilterType] = useState('')

  const fetchGrades = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/grades')
      const data = await res.json()
      if (data.success) setGrades(data.grades ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchGrades() }, [fetchGrades])

  const filtered = grades.filter(g => !filterType || g.gradeType === filterType)

  const avg = filtered.length
    ? (filtered.filter(g => g.numericValue !== null).reduce((s, g) => s + (g.numericValue ?? 0), 0) /
       Math.max(1, filtered.filter(g => g.numericValue !== null).length))
    : 0

  function gradeColor(val: string): { bg: string; color: string } {
    const n = parseFloat(val)
    if (n >= 5 || n >= 90)  return { bg: '#ECFDF5', color: '#16a34a' }
    if (n >= 4 || n >= 70)  return { bg: '#EFF6FF', color: '#3b82f6' }
    if (n >= 3 || n >= 50)  return { bg: '#FFFBEB', color: '#d97706' }
    if (n >= 1)              return { bg: '#FEF2F2', color: '#ef4444' }
    return { bg: '#F7F8FC', color: '#94a3b8' }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Оценки</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{grades.length}</span></p>
        </div>
        <button onClick={fetchGrades}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего оценок', value: grades.length,                                                       color: '#7856D9', bg: '#F3EFFF' },
          { label: 'Средний балл', value: avg.toFixed(2),                                                      color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Отличников (5)', value: grades.filter(g => parseFloat(g.valueDisplay) === 5).length,      color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Неудовл. (2)',   value: grades.filter(g => parseFloat(g.valueDisplay) <= 2).length,       color: '#ef4444', bg: '#FEF2F2' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <BarChart3 className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm flex gap-3">
        <div className="relative">
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            className="appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#7856D9]/40 min-w-[180px]">
            <option value="">Все типы</option>
            {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_1fr_auto_auto] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Ученик', 'Предмет · Класс', 'Четверть', 'Тип', 'Оценка'].map(h => (
            <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
          ))}
        </div>
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <BarChart3 className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Оценки не найдены</div>
          </div>
        )}
        {!loading && filtered.map(g => {
          const gc = gradeColor(g.valueDisplay)
          return (
            <div key={g.id}
              className="grid grid-cols-[2fr_1fr_1fr_auto_auto] gap-4 px-6 py-3 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors">
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm font-semibold text-[#17172F] truncate">{g.student.name}</div>
                <div className="text-xs text-slate-400 font-mono">{g.student.studentCode}</div>
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm text-slate-700 truncate">{g.subject}</div>
                <div className="text-xs text-slate-400">{g.class.name}</div>
              </div>
              <div className="flex items-center text-xs text-slate-500">{g.term?.name ?? '—'}</div>
              <div className="flex items-center">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-[#F7F8FC] text-slate-500">
                  {TYPE_LABEL[g.gradeType] ?? g.gradeType}
                </span>
              </div>
              <div className="flex items-center">
                <span className="text-sm font-black px-3 py-1 rounded-xl" style={{ background: gc.bg, color: gc.color }}>
                  {g.valueDisplay}
                </span>
              </div>
            </div>
          )
        })}
        {!loading && filtered.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8]">
            <span className="text-xs text-slate-400">Показано: {filtered.length}</span>
          </div>
        )}
      </div>
    </div>
  )
}
