'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Building2, RefreshCw, Loader2, Users, ChevronDown, Plus, X } from 'lucide-react'

interface AcademicYear { id: string; name: string; isCurrent: boolean }
interface ClassItem {
  id: string; name: string; gradeLevel: number; studentCount: number;
  maxCapacity: number | null; languageTrack: string;
  academicYear: AcademicYear;
  homeroomTeacher: { id: string; name: string } | null
}

interface TeacherOption { id: string; name: string; status: string }

const TRACK_LABEL: Record<string, string> = { ru: 'Русский', ky: 'Кыргызский', kz: 'Казахский' }

export default function ClassesPage() {
  const [classes, setClasses]       = useState<ClassItem[]>([])
  const [years, setYears]           = useState<AcademicYear[]>([])
  const [loading, setLoading]       = useState(true)
  const [filterYear, setFilterYear] = useState('')
  const [showForm, setShowForm]     = useState(false)
  const [form, setForm]             = useState({ name: '', gradeLevel: '', academicYearId: '', maxCapacity: '', languageTrack: 'ru', homeroomTeacherId: '' })
  const [teachers, setTeachers]     = useState<TeacherOption[]>([])
  const [assigning, setAssigning]   = useState('')
  const [assignError, setAssignError] = useState<{ id: string; text: string } | null>(null)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')

  const fetchClasses = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterYear) params.set('academicYearId', filterYear)
      const [classRes, yearRes] = await Promise.all([
        fetch(`/api/admin/classes?${params}`),
        fetch('/api/admin/academic-years'),
      ])
      const [classData, yearData] = await Promise.all([classRes.json(), yearRes.json()])
      if (classData.success) setClasses(classData.classes ?? [])
      if (yearData.success)  setYears(yearData.years ?? [])
    } finally {
      setLoading(false)
    }
  }, [filterYear])

  useEffect(() => { fetchClasses() }, [fetchClasses])

  // Only approved teachers can be homeroom teachers
  useEffect(() => {
    fetch('/api/admin/teachers').then(r => r.json())
      .then(d => setTeachers((d.teachers ?? []).filter((x: TeacherOption) => x.status === 'active')))
      .catch(() => setTeachers([]))
  }, [])

  async function assignHomeroom(classId: string, teacherId: string) {
    setAssigning(classId); setAssignError(null)
    try {
      const res = await fetch('/api/admin/classes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: classId, homeroomTeacherId: teacherId || null }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      const teacher = teachers.find(x => x.id === teacherId)
      setClasses(list => list.map(c => c.id === classId ? { ...c, homeroomTeacher: teacher ? { id: teacher.id, name: teacher.name } : null } : c))
    } catch (e) {
      setAssignError({ id: classId, text: e instanceof Error && e.message ? e.message : 'Не удалось сохранить' })
    } finally {
      setAssigning('')
    }
  }

  // Pre-select current year in form
  useEffect(() => {
    const current = years.find(y => y.isCurrent)
    if (current && !form.academicYearId) setForm(f => ({ ...f, academicYearId: current.id }))
  }, [years]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.name || !form.gradeLevel || !form.academicYearId) {
      setError('Заполните название, уровень и учебный год')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          gradeLevel: parseInt(form.gradeLevel),
          academicYearId: form.academicYearId,
          maxCapacity: form.maxCapacity ? parseInt(form.maxCapacity) : null,
          languageTrack: form.languageTrack,
          homeroomTeacherId: form.homeroomTeacherId || undefined,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setShowForm(false)
        setForm({ name: '', gradeLevel: '', academicYearId: form.academicYearId, maxCapacity: '', languageTrack: 'ru', homeroomTeacherId: '' })
        fetchClasses()
      } else {
        setError(data.message ?? 'Ошибка при создании')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить класс? Это действие нельзя отменить.')) return
    await fetch(`/api/admin/classes?id=${id}`, { method: 'DELETE' })
    fetchClasses()
  }

  // Group by grade level
  const gradeLevels = Array.from(new Set(classes.map(c => c.gradeLevel))).sort((a, b) => a - b)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Классы</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{classes.length}</span></p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchClasses}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
            <RefreshCw className="w-4 h-4" /> Обновить
          </button>
          <button onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-all">
            <Plus className="w-4 h-4" /> Добавить класс
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего классов',   value: classes.length,                                                       color: '#334155', bg: '#F1F5F9' },
          { label: 'Учеников',        value: classes.reduce((s, c) => s + c.studentCount, 0),                      color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Параллелей',      value: gradeLevels.length,                                                    color: '#10b981', bg: '#ECFDF5' },
          { label: 'Ср. наполняемость', value: classes.length ? Math.round(classes.reduce((s, c) => s + c.studentCount, 0) / classes.length) : 0, color: '#f59e0b', bg: '#FFFBEB' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Building2 className="w-4 h-4" style={{ color }} />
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
            <h2 className="text-sm font-black text-[#17172F]">Новый класс</h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Название класса *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="например: 5А" required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Уровень (класс) *</label>
              <input value={form.gradeLevel} onChange={e => setForm(f => ({ ...f, gradeLevel: e.target.value }))}
                type="number" min={1} max={12} placeholder="1–12" required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Учебный год *</label>
              <div className="relative">
                <select value={form.academicYearId} onChange={e => setForm(f => ({ ...f, academicYearId: e.target.value }))} required
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40">
                  <option value="">Выберите год</option>
                  {years.map(y => <option key={y.id} value={y.id}>{y.name}{y.isCurrent ? ' (текущий)' : ''}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Макс. учеников</label>
              <input value={form.maxCapacity} onChange={e => setForm(f => ({ ...f, maxCapacity: e.target.value }))}
                type="number" min={1} max={60} placeholder="30"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Язык обучения</label>
              <div className="relative">
                <select value={form.languageTrack} onChange={e => setForm(f => ({ ...f, languageTrack: e.target.value }))}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40">
                  <option value="ru">Русский</option>
                  <option value="ky">Кыргызский</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Классный руководитель</label>
              <div className="relative">
                <select value={form.homeroomTeacherId} onChange={e => setForm(f => ({ ...f, homeroomTeacherId: e.target.value }))}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40">
                  <option value="">Назначить позже</option>
                  {teachers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={saving}
                className="w-full px-4 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Создание...</> : 'Создать класс'}
              </button>
            </div>
          </form>
          {error && <p className="mt-3 text-xs text-red-500 bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
        </div>
      )}

      {/* Year filter */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Учебный год:</span>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilterYear('')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${!filterYear ? 'bg-[#334155] text-white' : 'bg-white border border-[#EEF0F8] text-slate-500 hover:border-[#334155]/30'}`}>
            Все
          </button>
          {years.map(y => (
            <button key={y.id} onClick={() => setFilterYear(y.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${filterYear === y.id ? 'bg-[#334155] text-white' : 'bg-white border border-[#EEF0F8] text-slate-500 hover:border-[#334155]/30'}`}>
              {y.name}{y.isCurrent ? ' ★' : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Class grid grouped by grade */}
      {loading && (
        <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
        </div>
      )}
      {!loading && classes.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
          <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <div className="text-sm font-semibold">Классы не найдены</div>
          <div className="text-xs mt-1">Создайте учебный год и добавьте классы</div>
        </div>
      )}
      {!loading && gradeLevels.map(level => {
        const levelClasses = classes.filter(c => c.gradeLevel === level)
        return (
          <div key={level}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{level} класс</span>
              <div className="flex-1 h-px bg-[#EEF0F8]" />
              <span className="text-xs text-slate-400">{levelClasses.length} {levelClasses.length === 1 ? 'класс' : 'класса'}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {levelClasses.map((cls) => {
                const fill = cls.maxCapacity ? Math.round((cls.studentCount / cls.maxCapacity) * 100) : null
                return (
                  <div key={cls.id} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm hover:shadow-md hover:border-[#334155]/20 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-xl font-black text-[#17172F]">{cls.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{cls.academicYear.name}</div>
                      </div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: '#F1F5F9', color: '#334155' }}>
                        {TRACK_LABEL[cls.languageTrack] ?? cls.languageTrack}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-sm font-semibold text-slate-700">{cls.studentCount}</span>
                      {cls.maxCapacity && <span className="text-xs text-slate-400">/ {cls.maxCapacity}</span>}
                    </div>
                    {fill !== null && (
                      <div className="mb-3">
                        <div className="h-1.5 rounded-full bg-[#EEF0F8] overflow-hidden">
                          <div className="h-full rounded-full transition-all"
                            style={{ width: `${Math.min(fill, 100)}%`, background: fill > 90 ? '#ef4444' : fill > 70 ? '#f59e0b' : '#334155' }} />
                        </div>
                        <div className="text-xs text-slate-400 mt-1">{fill}% заполнен</div>
                      </div>
                    )}
                    <label className="block">
                      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-600">
                        Классный руководитель
                        {assigning === cls.id && <Loader2 className="w-3 h-3 animate-spin text-slate-400" />}
                      </span>
                      <span className="relative block">
                        <select value={cls.homeroomTeacher?.id ?? ''} disabled={assigning === cls.id}
                          onChange={e => void assignHomeroom(cls.id, e.target.value)}
                          className={`w-full appearance-none truncate pl-3 pr-8 py-2 rounded-xl text-sm border outline-none focus:border-[#334155]/40 disabled:opacity-60 ${cls.homeroomTeacher ? 'bg-[#F7F8FC] border-[#EEF0F8] font-semibold text-slate-700' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                          <option value="">Не назначен</option>
                          {cls.homeroomTeacher && !teachers.some(x => x.id === cls.homeroomTeacher?.id) && (
                            <option value={cls.homeroomTeacher.id}>{cls.homeroomTeacher.name}</option>
                          )}
                          {teachers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
                        </select>
                        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      </span>
                      {assignError?.id === cls.id && <span role="alert" className="mt-1 block text-xs text-red-500">{assignError.text}</span>}
                    </label>
                    <div className="mt-3 pt-3 border-t border-[#F7F8FC] flex justify-end">
                      <button onClick={() => handleDelete(cls.id)}
                        className="text-xs text-slate-400 hover:text-red-400 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors">
                        Удалить
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
