'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Clock, RefreshCw, Loader2, ChevronDown, Calendar } from 'lucide-react'

interface LessonItem {
  id: string; date: string; startTime: string; endTime: string;
  topic: string | null; status: string;
  class: { id: string; name: string; gradeLevel: number };
  subject: { id: string; code: string; name: string };
  teacher: { id: string; name: string };
  room: { id: string; name: string; code: string } | null;
}

const STATUS_STYLE: Record<string, { label: string; bg: string; color: string }> = {
  scheduled:  { label: 'Запланирован', bg: '#EFF6FF', color: '#3b82f6' },
  completed:  { label: 'Проведён',     bg: '#ECFDF5', color: '#16a34a' },
  cancelled:  { label: 'Отменён',      bg: '#FEF2F2', color: '#ef4444' },
  rescheduled:{ label: 'Перенесён',    bg: '#FFFBEB', color: '#d97706' },
}

const DAYS = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб']

function today() {
  if (typeof window === 'undefined') {
    // На сервере возвращаем статическую дату
    return '2024-01-01'
  }
  const d = new Date()
  return d.toISOString().split('T')[0]
}
function weekStart(dateStr: string) {
  const d = new Date(dateStr)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}
function addDays(dateStr: string, n: number) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

export default function SchedulePage() {
  const [lessons, setLessons]   = useState<LessonItem[]>([])
  const [loading, setLoading]   = useState(true)
  const [week, setWeek]         = useState('')
  const [filterClass, setFilterClass] = useState('')
  
  useEffect(() => {
    // Устанавливаем неделю только на клиенте
    setWeek(weekStart(today()))
  }, [])
  const [classes, setClasses]   = useState<{ id: string; name: string }[]>([])

  const fetchLessons = useCallback(async () => {
    setLoading(true)
    try {
      const to = addDays(week, 6)
      const params = new URLSearchParams({ from: week, to })
      if (filterClass) params.set('classId', filterClass)
      const res = await fetch(`/api/admin/schedule?${params}`)
      const data = await res.json()
      if (data.success) setLessons(data.lessons ?? [])
    } finally {
      setLoading(false)
    }
  }, [week, filterClass])

  async function fetchClasses() {
    const res  = await fetch('/api/admin/classes')
    const data = await res.json()
    if (data.success) setClasses(data.classes ?? [])
  }

  useEffect(() => { fetchClasses() }, [])
  useEffect(() => { 
    if (week) {
      fetchLessons()
    }
  }, [fetchLessons, week])

  // Если week еще не установлена, показываем загрузку
  if (!week) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    )
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(week, i))

  function fmt(timeStr: string) {
    return new Date(timeStr).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  }
  function fmtDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Расписание</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Неделя: <span className="font-semibold text-slate-600">{fmtDate(week)} — {fmtDate(addDays(week, 6))}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setWeek(w => weekStart(addDays(w, -7)))}
            className="px-3 py-2 rounded-xl text-sm bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
            ← Пред.
          </button>
          <button onClick={() => setWeek(weekStart(today()))}
            className="px-3 py-2 rounded-xl text-sm bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
            Сегодня
          </button>
          <button onClick={() => setWeek(w => weekStart(addDays(w, 7)))}
            className="px-3 py-2 rounded-xl text-sm bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
            След. →
          </button>
          <button onClick={fetchLessons}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Class filter */}
      <div className="flex items-center gap-3 bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">Класс:</span>
        <div className="relative">
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#7856D9]/40 min-w-[150px]">
            <option value="">Все классы</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Уроков на неделе', value: lessons.length,                                        color: '#7856D9', bg: '#F3EFFF' },
          { label: 'Запланировано',    value: lessons.filter(l => l.status === 'scheduled').length,  color: '#3b82f6', bg: '#EFF6FF' },
          { label: 'Проведено',        value: lessons.filter(l => l.status === 'completed').length,  color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Отменено',         value: lessons.filter(l => l.status === 'cancelled').length,  color: '#ef4444', bg: '#FEF2F2' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Clock className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Weekly grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {weekDays.slice(1, 6).map((date) => {
            const dayLessons = lessons
              .filter(l => l.date.startsWith(date))
              .sort((a, b) => a.startTime.localeCompare(b.startTime))
            const dayLabel = DAYS[new Date(date).getDay()]
            const isToday = date === today()
            return (
              <div key={date}
                className={`rounded-2xl border p-3 ${isToday ? 'border-[#7856D9]/30 bg-[#FAF8FF]' : 'border-[#EEF0F8] bg-white'}`}>
                <div className={`text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-1.5 ${isToday ? 'text-[#7856D9]' : 'text-slate-400'}`}>
                  <Calendar className="w-3 h-3" />
                  {dayLabel} · {fmtDate(date)}
                </div>
                {dayLessons.length === 0
                  ? <div className="text-xs text-slate-300 text-center py-4">Нет уроков</div>
                  : <div className="space-y-2">
                      {dayLessons.map(l => {
                        const st = STATUS_STYLE[l.status] ?? STATUS_STYLE.scheduled
                        return (
                          <div key={l.id} className="p-2 rounded-xl border border-[#EEF0F8] bg-white hover:border-[#7856D9]/20 transition-colors">
                            <div className="text-xs font-bold text-[#17172F] truncate">{l.subject.name}</div>
                            <div className="text-xs text-slate-500 truncate">{l.class.name} · {l.teacher.name.split(' ')[0]}</div>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-slate-400">{fmt(l.startTime)}–{fmt(l.endTime)}</span>
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: st.bg, color: st.color }}>
                                {st.label}
                              </span>
                            </div>
                            {l.room && <div className="text-xs text-slate-400 mt-0.5">🚪 {l.room.code}</div>}
                          </div>
                        )
                      })}
                    </div>
                }
              </div>
            )
          })}
        </div>
      )}

      {/* Full list below */}
      {!loading && lessons.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
          <div className="px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Все уроки недели ({lessons.length})</span>
          </div>
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
            {['Дата / Время', 'Класс', 'Предмет', 'Учитель', 'Статус'].map(h => (
              <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
            ))}
          </div>
          {lessons.map(l => {
            const st = STATUS_STYLE[l.status] ?? STATUS_STYLE.scheduled
            return (
              <div key={l.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors text-sm">
                <div>
                  <div className="font-semibold text-[#17172F]">{fmtDate(l.date)}</div>
                  <div className="text-xs text-slate-400">{fmt(l.startTime)}–{fmt(l.endTime)}</div>
                </div>
                <div className="flex items-center text-slate-700">{l.class.name}</div>
                <div className="flex items-center text-slate-700 truncate">{l.subject.name}</div>
                <div className="flex items-center text-slate-500 truncate">{l.teacher.name}</div>
                <div className="flex items-center">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: st.bg, color: st.color }}>
                    {st.label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
