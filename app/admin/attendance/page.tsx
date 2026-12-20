'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { ClipboardList, RefreshCw, Loader2, ChevronDown } from 'lucide-react'

interface AttendanceItem {
  id: string; status: string; lateMinutes: number | null; reason: string | null; createdAt: string; markedBy: string;
  student: { id: string; name: string; studentCode: string };
  lesson: { id: string; date: string; class: { id: string; name: string }; subject: string };
}

const STATUS_STYLE: Record<string, { label: string; bg: string; color: string; emoji: string }> = {
  present:  { label: 'Присутствовал', bg: '#ECFDF5', color: '#16a34a', emoji: '✅' },
  absent:   { label: 'НБ (отсутствовал)',  bg: '#FEF2F2', color: '#ef4444', emoji: '❌' },
  late:     { label: 'Опоздал',       bg: '#FFFBEB', color: '#d97706', emoji: '🕐' },
  excused:  { label: 'Уважит. причина', bg: '#EFF6FF', color: '#3b82f6', emoji: '📋' },
}

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<AttendanceItem[]>([])
  const [loading, setLoading]       = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterClass, setFilterClass]   = useState('')
  const [classes, setClasses]           = useState<{ id: string; name: string }[]>([])
  const [filterFrom, setFilterFrom]     = useState('')
  const [filterTo, setFilterTo]         = useState('')
  const [stats, setStats]           = useState({ present: 0, absent: 0, late: 0, excused: 0 })

  const fetchAttendance = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterStatus) params.set('status', filterStatus)
      if (filterClass)  params.set('classId', filterClass)
      if (filterFrom)   params.set('from', filterFrom)
      if (filterTo)     params.set('to', filterTo)
      const res = await fetch(`/api/admin/attendance?${params}`, { cache: 'no-store' })
      const data = await res.json()
      if (data.success) {
        setAttendance(data.attendance ?? [])
        setStats(data.stats ?? { present: 0, absent: 0, late: 0, excused: 0 })
      }
    } catch {
      // a failed background refresh keeps the rows already shown
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterClass, filterFrom, filterTo])

  // Marks made by teachers appear here by themselves while the page is open.
  useEffect(() => {
    void Promise.resolve().then(() => fetchAttendance())
    const timer = setInterval(() => { if (!document.hidden) void fetchAttendance(true) }, 20_000)
    return () => clearInterval(timer)
  }, [fetchAttendance])
  useEffect(() => {
    fetch('/api/admin/classes').then(r => r.json()).then(d => setClasses(d.classes ?? [])).catch(() => {})
  }, [])

  const total = stats.present + stats.absent + stats.late + stats.excused
  const presentPct = total ? Math.round((stats.present / total) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Посещаемость</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Показатель: <span className="font-semibold text-[#16a34a]">{presentPct}%</span>
          </p>
        </div>
        <button onClick={() => void fetchAttendance()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Присутствовали', value: stats.present, color: '#16a34a', bg: '#ECFDF5' },
          { label: 'НБ (отсутствовали)',  value: stats.absent,  color: '#ef4444', bg: '#FEF2F2' },
          { label: 'Опоздали',       value: stats.late,    color: '#d97706', bg: '#FFFBEB' },
          { label: '% посещаемости', value: `${presentPct}%`, color: '#334155', bg: '#F1F5F9' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <ClipboardList className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <div className="relative">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="w-full sm:w-auto appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[180px]">
              <option value="">Все статусы</option>
              <option value="present">Присутствовал</option>
              <option value="absent">НБ (отсутствовал)</option>
              <option value="late">Опоздал</option>
              <option value="excused">Уважит. причина</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)} aria-label="Класс"
            className="rounded-xl border border-[#EEF0F8] bg-[#F7F8FC] px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-[#334155]/40">
            <option value="">Все классы</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex items-center gap-2">
            <span className="w-6 text-xs text-slate-500 whitespace-nowrap sm:w-auto">С:</span>
            <input value={filterFrom} onChange={e => setFilterFrom(e.target.value)} type="date"
              className="min-w-0 flex-1 px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 text-xs text-slate-500 whitespace-nowrap sm:w-auto">По:</span>
            <input value={filterTo} onChange={e => setFilterTo(e.target.value)} type="date"
              className="min-w-0 flex-1 px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
          </div>
          <button onClick={() => void fetchAttendance()}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-colors">
            Применить
          </button>
          {(filterStatus || filterClass || filterFrom || filterTo) && (
            <button onClick={() => { setFilterStatus(''); setFilterClass(''); setFilterFrom(''); setFilterTo('') }}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-red-400 transition-colors">
              Сбросить
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-x-auto">
        <div className="grid min-w-[860px] grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_170px_90px_minmax(0,1.3fr)] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Ученик', 'Класс · Предмет', 'Дата', 'Статус', 'Опозд.', 'Кто отметил'].map(h => (
            <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && attendance.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <ClipboardList className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Данные посещаемости не найдены</div>
          </div>
        )}
        {!loading && attendance.map((a) => {
          const st = STATUS_STYLE[a.status] ?? STATUS_STYLE.present
          return (
            <div key={a.id}
              className="grid min-w-[860px] grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_170px_90px_minmax(0,1.3fr)] gap-4 px-6 py-3 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors">
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm font-semibold text-[#17172F] truncate">{a.student.name}</div>
                <div className="text-xs text-slate-400 font-mono">{a.student.studentCode}</div>
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm text-slate-700 truncate">{a.lesson.class.name}</div>
                <div className="text-xs text-slate-400 truncate">{a.lesson.subject}</div>
              </div>
              <div className="flex items-center text-sm text-slate-500">
                {new Date(a.lesson.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' })}
              </div>
              <div className="flex items-center">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ background: st.bg, color: st.color }}>
                  {st.emoji} {st.label}
                </span>
              </div>
              <div className="flex items-center text-xs text-slate-400">
                {a.lateMinutes ? `${a.lateMinutes} мин` : '—'}
              </div>
              <div className="flex min-w-0 items-center text-sm text-slate-500"><span className="truncate">{a.markedBy || '—'}</span></div>
            </div>
          )
        })}
        {!loading && attendance.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8]">
            <span className="text-xs text-slate-400">Показано записей: {attendance.length}</span>
          </div>
        )}
      </div>
    </div>
  )
}
