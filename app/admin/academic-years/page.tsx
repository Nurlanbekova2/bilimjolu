'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { CalendarDays, RefreshCw, Loader2, Plus, X, Star } from 'lucide-react'

interface AcademicYear {
  id: string; name: string; startDate: string; endDate: string;
  isCurrent: boolean; status: string;
  _count?: { classes: number }
}

const STATUS_LABEL: Record<string, { label: string; bg: string; color: string }> = {
  planned:    { label: 'Запланирован',  bg: '#EFF6FF', color: '#3b82f6' },
  active:     { label: 'Активен',       bg: '#ECFDF5', color: '#16a34a' },
  completed:  { label: 'Завершён',      bg: '#F7F8FC', color: '#94a3b8' },
  archived:   { label: 'Архив',         bg: '#F7F8FC', color: '#94a3b8' },
}

export default function AcademicYearsPage() {
  const [years, setYears]       = useState<AcademicYear[]>([])
  const [loading, setLoading]   = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ name: '', startDate: '', endDate: '', isCurrent: false })
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  const fetchYears = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/academic-years')
      const data = await res.json()
      if (data.success) setYears(data.years ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchYears() }, [fetchYears])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.name || !form.startDate || !form.endDate) { setError('Заполните все поля'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/academic-years', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        setShowForm(false)
        setForm({ name: '', startDate: '', endDate: '', isCurrent: false })
        fetchYears()
      } else {
        setError(data.message ?? 'Ошибка при создании')
      }
    } finally {
      setSaving(false)
    }
  }

  async function setCurrent(id: string) {
    await fetch('/api/admin/academic-years', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isCurrent: true }),
    })
    fetchYears()
  }

  async function updateStatus(id: string, status: string) {
    await fetch('/api/admin/academic-years', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    fetchYears()
  }

  const currentYear = years.find(y => y.isCurrent)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Учебные годы</h1>
          {currentYear && (
            <p className="text-sm text-slate-400 mt-0.5">
              Текущий: <span className="font-semibold text-[#334155]">{currentYear.name}</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchYears}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
            <RefreshCw className="w-4 h-4" /> Обновить
          </button>
          <button onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-all">
            <Plus className="w-4 h-4" /> Новый год
          </button>
        </div>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#334155]/30 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-[#17172F]">Новый учебный год</h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Название *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="2025–2026" required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Начало *</label>
              <input value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                type="date" required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Конец *</label>
              <input value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                type="date" required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                <input type="checkbox" checked={form.isCurrent} onChange={e => setForm(f => ({ ...f, isCurrent: e.target.checked }))}
                  className="rounded" />
                Текущий год
              </label>
              <button type="submit" disabled={saving}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Создание...</> : 'Создать'}
              </button>
            </div>
          </form>
          {error && <p className="mt-3 text-xs text-red-500 bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
        </div>
      )}

      {/* Years list */}
      {loading && (
        <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
        </div>
      )}
      {!loading && years.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
          <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <div className="text-sm font-semibold">Учебные годы не созданы</div>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {!loading && years.map((y) => {
          const st = STATUS_LABEL[y.status] ?? STATUS_LABEL.planned
          const start = new Date(y.startDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
          const end   = new Date(y.endDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
          return (
            <div key={y.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md ${y.isCurrent ? 'border-[#334155]/40 bg-gradient-to-br from-white to-[#FAF8FF]' : 'border-[#EEF0F8]'}`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-[#17172F]">{y.name}</span>
                    {y.isCurrent && <Star className="w-4 h-4 text-[#334155] fill-[#334155]" />}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{start} — {end}</div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ background: st.bg, color: st.color }}>
                  {st.label}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F7F8FC]">
                <div className="flex items-center gap-3">
                  {!y.isCurrent && (
                    <button onClick={() => setCurrent(y.id)}
                      className="text-xs font-semibold text-[#334155] hover:underline">
                      Сделать текущим
                    </button>
                  )}
                  {y.isCurrent && <span className="text-xs text-[#334155] font-semibold">★ Текущий</span>}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {(['planned','active','completed'] as const).map(s => (
                    <button key={s} onClick={() => updateStatus(y.id, s)}
                      className={`text-xs px-2 py-1.5 sm:py-0.5 rounded-lg transition-colors ${y.status === s ? 'font-bold' : 'text-slate-400 hover:text-slate-600'}`}
                      style={y.status === s ? { background: STATUS_LABEL[s].bg, color: STATUS_LABEL[s].color } : {}}>
                      {STATUS_LABEL[s].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
