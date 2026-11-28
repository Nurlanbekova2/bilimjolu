'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { UserPlus, RefreshCw, Loader2, ChevronDown, Phone, Mail, Check, X } from 'lucide-react'

interface Application {
  id: string; applicationNumber: string; studentName: string;
  studentBirthDate: string | null; studentGender: string | null;
  targetGradeLevel: number; status: string; createdAt: string;
  examOrInterviewAt: string | null; parentFullName: string | null;
  parentPhone: string | null; parentEmail: string | null;
  comment: string | null; decisionNotes: string | null;
  academicYear: { id: string; name: string } | null;
  enrolledStudent: { id: string; name: string } | null;
}

const STATUS_STYLE: Record<string, { label: string; bg: string; color: string }> = {
  new:        { label: 'Новая',      bg: '#EFF6FF', color: '#3b82f6' },
  reviewing:  { label: 'На рассмотрении', bg: '#FFFBEB', color: '#d97706' },
  interview:  { label: 'Собеседование', bg: '#F3EFFF', color: '#7856D9' },
  approved:   { label: 'Принят',     bg: '#ECFDF5', color: '#16a34a' },
  rejected:   { label: 'Отклонён',   bg: '#FEF2F2', color: '#ef4444' },
  waitlisted: { label: 'Лист ожидания', bg: '#FFF7ED', color: '#ea580c' },
}

export default function AdmissionsPage() {
  const [apps, setApps]           = useState<Application[]>([])
  const [loading, setLoading]     = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [expanded, setExpanded]   = useState<string | null>(null)
  const [updating, setUpdating]   = useState<string | null>(null)
  const [stats, setStats]         = useState({ total: 0, new: 0, approved: 0, rejected: 0 })

  const fetchApps = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterStatus) params.set('status', filterStatus)
      const res  = await fetch(`/api/admin/admissions?${params}`)
      const data = await res.json()
      if (data.success) {
        setApps(data.applications ?? [])
        setStats(data.stats ?? { total: 0, new: 0, approved: 0, rejected: 0 })
      }
    } finally {
      setLoading(false)
    }
  }, [filterStatus])

  useEffect(() => { fetchApps() }, [fetchApps])

  async function updateStatus(id: string, status: string) {
    setUpdating(id)
    try {
      await fetch('/api/admin/admissions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      fetchApps()
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Приём учеников</h1>
          <p className="text-sm text-slate-400 mt-0.5">Заявок: <span className="font-semibold text-slate-600">{stats.total}</span></p>
        </div>
        <button onClick={fetchApps}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего заявок',  value: stats.total,    color: '#7856D9', bg: '#F3EFFF' },
          { label: 'Новых',         value: stats.new,      color: '#3b82f6', bg: '#EFF6FF' },
          { label: 'Принято',       value: stats.approved, color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Отклонено',     value: stats.rejected, color: '#ef4444', bg: '#FEF2F2' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <UserPlus className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {[['', 'Все'], ['new', 'Новые'], ['reviewing', 'На рассмотрении'], ['interview', 'Собеседование'], ['approved', 'Принятые'], ['rejected', 'Отклонённые']].map(([v, l]) => (
          <button key={v} onClick={() => setFilterStatus(v)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filterStatus === v ? 'bg-[#7856D9] text-white' : 'bg-white border border-[#EEF0F8] text-slate-500 hover:border-[#7856D9]/30'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && apps.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <UserPlus className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Заявки не найдены</div>
          </div>
        )}
        {!loading && apps.map(a => {
          const st = STATUS_STYLE[a.status] ?? STATUS_STYLE.new
          return (
            <div key={a.id} className="border-b border-[#F7F8FC] last:border-0">
              <div
                className="flex items-center justify-between px-6 py-4 hover:bg-[#F9F9FF] transition-colors cursor-pointer"
                onClick={() => setExpanded(expanded === a.id ? null : a.id)}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#17172F] truncate">{a.studentName}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      #{a.applicationNumber} · {a.targetGradeLevel} класс · {a.academicYear?.name ?? '—'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ background: st.bg, color: st.color }}>
                    {st.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(a.createdAt).toLocaleDateString('ru-RU')}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expanded === a.id ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {expanded === a.id && (
                <div className="px-6 pb-5 bg-[#FAFAFE] border-t border-[#EEF0F8]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                    <div className="space-y-2">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-wide">Данные ученика</h3>
                      <div className="text-sm text-slate-700 font-semibold">{a.studentName}</div>
                      {a.studentBirthDate && <div className="text-xs text-slate-500">Дата рождения: {new Date(a.studentBirthDate).toLocaleDateString('ru-RU')}</div>}
                      {a.studentGender && <div className="text-xs text-slate-500">Пол: {a.studentGender}</div>}
                      <div className="text-xs text-slate-500">Желаемый класс: {a.targetGradeLevel}</div>
                      {a.examOrInterviewAt && <div className="text-xs text-slate-500">Собеседование: {new Date(a.examOrInterviewAt).toLocaleString('ru-RU')}</div>}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-wide">Контакт родителя</h3>
                      {a.parentFullName && <div className="text-sm font-semibold text-slate-700">{a.parentFullName}</div>}
                      {a.parentPhone && <div className="flex items-center gap-1.5 text-xs text-slate-500"><Phone className="w-3 h-3" />{a.parentPhone}</div>}
                      {a.parentEmail && <div className="flex items-center gap-1.5 text-xs text-slate-500"><Mail className="w-3 h-3" />{a.parentEmail}</div>}
                    </div>
                  </div>
                  {a.comment && (
                    <div className="mt-3 p-3 rounded-xl bg-white border border-[#EEF0F8]">
                      <div className="text-xs font-bold text-slate-400 mb-1">Комментарий:</div>
                      <div className="text-sm text-slate-600">{a.comment}</div>
                    </div>
                  )}
                  {/* Action buttons */}
                  {a.status !== 'approved' && a.status !== 'rejected' && (
                    <div className="flex items-center gap-2 mt-4">
                      <span className="text-xs font-bold text-slate-400 mr-1">Изменить статус:</span>
                      <button
                        onClick={() => updateStatus(a.id, 'approved')} disabled={updating === a.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#ECFDF5] text-[#16a34a] hover:bg-green-100 transition-colors disabled:opacity-60">
                        {updating === a.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                        Принять
                      </button>
                      <button
                        onClick={() => updateStatus(a.id, 'reviewing')} disabled={updating === a.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FFFBEB] text-[#d97706] hover:bg-yellow-100 transition-colors disabled:opacity-60">
                        На рассмотрение
                      </button>
                      <button
                        onClick={() => updateStatus(a.id, 'rejected')} disabled={updating === a.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FEF2F2] text-[#ef4444] hover:bg-red-100 transition-colors disabled:opacity-60">
                        <X className="w-3 h-3" />
                        Отклонить
                      </button>
                    </div>
                  )}
                  {a.enrolledStudent && (
                    <div className="mt-3 text-xs text-[#16a34a] font-semibold">
                      ✅ Зачислен: {a.enrolledStudent.name}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
