'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { BookMarked, Search, RefreshCw, Loader2, Plus, X, ToggleLeft, ToggleRight } from 'lucide-react'

interface Subject { id: string; code: string; name: string; isActive: boolean; classCount: number }

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ code: '', nameRu: '', nameKy: '' })
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  const fetchSubjects = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const res = await fetch(`/api/admin/subjects?${params}`)
      const data = await res.json()
      if (data.success) setSubjects(data.subjects ?? [])
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => { fetchSubjects() }, [fetchSubjects])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.code || !form.nameRu) { setError('Код и название обязательны'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        setShowForm(false)
        setForm({ code: '', nameRu: '', nameKy: '' })
        fetchSubjects()
      } else {
        setError(data.message ?? 'Ошибка при создании')
      }
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(id: string, current: boolean) {
    await fetch('/api/admin/subjects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isActive: !current }),
    })
    fetchSubjects()
  }

  const active   = subjects.filter(s => s.isActive)
  const inactive = subjects.filter(s => !s.isActive)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Предметы</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{subjects.length}</span></p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchSubjects}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
            <RefreshCw className="w-4 h-4" /> Обновить
          </button>
          <button onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-all">
            <Plus className="w-4 h-4" /> Добавить предмет
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Всего предметов', value: subjects.length, color: '#334155', bg: '#F1F5F9' },
          { label: 'Активных',        value: active.length,   color: '#10b981', bg: '#ECFDF5' },
          { label: 'Неактивных',      value: inactive.length, color: '#94a3b8', bg: '#F7F8FC' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <BookMarked className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#334155]/30 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-[#17172F]">Новый предмет</h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Код *</label>
              <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="MATH, PHYS, HIST…" required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Название (рус) *</label>
              <input value={form.nameRu} onChange={e => setForm(f => ({ ...f, nameRu: e.target.value }))}
                placeholder="Математика" required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Название (кырг)</label>
              <input value={form.nameKy} onChange={e => setForm(f => ({ ...f, nameKy: e.target.value }))}
                placeholder="Математика"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div className="sm:col-span-3 flex items-center gap-3">
              <button type="submit" disabled={saving}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] disabled:opacity-60 transition-colors flex items-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Сохранение...</> : 'Создать предмет'}
              </button>
              {error && <p className="text-xs text-red-500">{error}</p>}
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchSubjects()}
              placeholder="Поиск по коду или названию..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40" />
          </div>
          <button onClick={fetchSubjects}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-colors">
            Найти
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-x-auto">
        <div className="grid min-w-[480px] grid-cols-[1fr_2fr_1fr_auto] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Код', 'Название', 'Классов', 'Статус'].map(h => (
            <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && subjects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <BookMarked className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Предметы не найдены</div>
          </div>
        )}
        {!loading && subjects.map((s) => (
          <div key={s.id}
            className={`grid min-w-[480px] grid-cols-[1fr_2fr_1fr_auto] gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 transition-colors ${s.isActive ? 'hover:bg-[#F9F9FF]' : 'opacity-50 bg-slate-50/50'}`}>
            <div className="flex items-center">
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[#F7F8FC] border border-[#EEF0F8] text-slate-600">
                {s.code}
              </span>
            </div>
            <div className="flex items-center">
              <span className="text-sm font-semibold text-[#17172F]">{s.name}</span>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-slate-500">{s.classCount}</span>
            </div>
            <div className="flex items-center">
              <button onClick={() => toggleActive(s.id, s.isActive)}
                className="flex items-center gap-1.5 text-xs font-semibold transition-colors hover:opacity-80"
                style={{ color: s.isActive ? '#16a34a' : '#94a3b8' }}>
                {s.isActive
                  ? <><ToggleRight className="w-5 h-5" /> Активен</>
                  : <><ToggleLeft className="w-5 h-5" /> Откл.</>}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
