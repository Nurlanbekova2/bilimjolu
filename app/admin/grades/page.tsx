'use client'

import React, { useEffect, useState, useCallback, useMemo } from 'react'
import { BarChart3, RefreshCw, Loader2, ChevronDown, Plus, Trash2, CalendarRange } from 'lucide-react'

interface GradeItem {
  id: string; gradeType: string; valueDisplay: string; numericValue: number | null;
  weight: number; comment: string | null; createdAt: string;
  student: { id: string; name: string; studentCode: string };
  subject: string; class: { id: string; name: string };
  term: { id: string; name: string } | null;
}
interface ClassItem { id: string; name: string; academicYear: { id: string; name: string } }
interface Term { id: string; name: string; startDate: string; endDate: string; gradeCount: number }
interface Option { id: string; name: string }

const TYPE_LABEL: Record<string, string> = {
  current: 'Текущая', control: 'Контрольная', exam: 'Экзамен',
  homework: 'Домашняя', term: 'Четверть', year: 'Годовая',
}

const inputCls =
  'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

function Select({ value, onChange, children, className = '' }: {
  value: string; onChange: (v: string) => void; children: React.ReactNode; className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        className={`${inputCls} pr-8`}
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          MozAppearance: 'none',
          backgroundImage: 'none',
        }}
      >
        {children}
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  )
}

function gradeColor(val: string): { bg: string; color: string } {
  const n = parseFloat(val)
  if (n >= 5 || n >= 90)  return { bg: '#ECFDF5', color: '#16a34a' }
  if (n >= 4 || n >= 70)  return { bg: '#EFF6FF', color: '#3b82f6' }
  if (n >= 3 || n >= 50)  return { bg: '#FFFBEB', color: '#d97706' }
  if (n >= 1)              return { bg: '#FEF2F2', color: '#ef4444' }
  return { bg: '#F7F8FC', color: '#94a3b8' }
}

export default function GradesPage() {
  const [classes, setClasses]   = useState<ClassItem[]>([])
  const [classId, setClassId]   = useState('')
  const [terms, setTerms]       = useState<Term[]>([])
  const [termId, setTermId]     = useState('')
  const [students, setStudents] = useState<Option[]>([])
  const [subjects, setSubjects] = useState<Option[]>([])
  const [grades, setGrades]     = useState<GradeItem[]>([])
  const [reload, setReload]     = useState(0)
  const [loadedKey, setLoadedKey] = useState('')
  const [error, setError]       = useState('')
  const [saving, setSaving]     = useState(false)
  const [filterType, setFilterType] = useState('')
  const [form, setForm] = useState({ studentId: '', subjectId: '', gradeType: 'current', value: '', comment: '' })
  const [showTermForm, setShowTermForm] = useState(false)
  const [termForm, setTermForm] = useState({ name: '', startDate: '', endDate: '' })

  const cls = useMemo(() => classes.find(c => c.id === classId), [classes, classId])

  useEffect(() => {
    fetch('/api/admin/classes').then(r => r.json()).then(d => {
      const list: ClassItem[] = d.classes ?? []
      setClasses(list)
      if (list[0]) setClassId(cur => cur || list[0].id)
    })
  }, [])

  const fetchTerms = useCallback(async (yearId: string) => {
    const d = await fetch(`/api/admin/terms?academicYearId=${yearId}`).then(r => r.json())
    const list: Term[] = d.terms ?? []
    setTerms(list)
    const now = new Date().toISOString().slice(0, 10)
    const current = list.find(t => t.startDate.slice(0, 10) <= now && now <= t.endDate.slice(0, 10))
    setTermId(cur => (list.some(t => t.id === cur) ? cur : current?.id ?? list[0]?.id ?? ''))
  }, [])

  // Четверти, ученики и предметы выбранного класса
  useEffect(() => {
    if (!cls) return
    void Promise.resolve().then(() => fetchTerms(cls.academicYear.id))
    Promise.all([
      fetch(`/api/admin/students?classId=${cls.id}`).then(r => r.json()),
      fetch(`/api/admin/schedule?classId=${cls.id}`).then(r => r.json()),
    ]).then(([s, sch]) => {
      setStudents((s.students ?? []).map((x: { id: string; name: string }) => ({ id: x.id, name: x.name })))
      const subj = new Map<string, string>()
      for (const l of sch.lessons ?? []) subj.set(l.subject.id, l.subject.name)
      setSubjects([...subj].map(([id, name]) => ({ id, name })))
    })
  }, [cls, fetchTerms])

  const fetchGrades = useCallback(() => setReload(n => n + 1), [])
  const key = `${classId}|${termId}|${reload}`
  const loading = classes.length > 0 && !loadedKey.startsWith(`${classId}|${termId}|`)

  useEffect(() => {
    if (!classId) return
    let ignore = false
    const params = new URLSearchParams({ classId })
    if (termId) params.set('termId', termId)
    fetch(`/api/admin/grades?${params}`).then(r => r.json())
      .then(d => { if (!ignore) { setGrades(d.grades ?? []); setLoadedKey(key) } })
    return () => { ignore = true }
  }, [classId, termId, key])

  async function addGrade(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!termId) { setError('Сначала добавьте учебную четверть'); return }
    setSaving(true)
    try {
      const data = await fetch('/api/admin/grades', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, classId, termId }),
      }).then(r => r.json())
      if (!data.success) { setError(data.message ?? 'Ошибка'); return }
      setForm(f => ({ ...f, value: '', comment: '' }))
      fetchGrades()
    } finally {
      setSaving(false)
    }
  }

  async function deleteGrade(id: string) {
    if (!confirm('Удалить оценку?')) return
    await fetch(`/api/admin/grades?id=${id}`, { method: 'DELETE' })
    fetchGrades()
  }

  async function addTerm(e: React.FormEvent) {
    e.preventDefault()
    if (!cls) return
    setError('')
    const data = await fetch('/api/admin/terms', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...termForm, academicYearId: cls.academicYear.id }),
    }).then(r => r.json())
    if (!data.success) { setError(data.message ?? 'Ошибка'); return }
    setTermForm({ name: '', startDate: '', endDate: '' })
    setShowTermForm(false)
    await fetchTerms(cls.academicYear.id)
    setTermId(data.id)
  }

  const filtered = grades.filter(g => !filterType || g.gradeType === filterType)
  const nums = filtered.filter(g => g.numericValue !== null)
  const avg = nums.length ? nums.reduce((s, g) => s + (g.numericValue ?? 0), 0) / nums.length : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Оценки</h1>
          <p className="text-sm text-slate-400 mt-0.5">Ученики видят свои оценки в разделе «Успеваемость»</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={classId} onChange={setClassId} className="min-w-[160px]">
            {classes.length === 0 && <option value="">Нет классов</option>}
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select value={termId} onChange={setTermId} className="min-w-[180px]">
            {terms.length === 0 && <option value="">Нет четвертей</option>}
            {terms.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <button onClick={() => setShowTermForm(v => !v)} disabled={!cls}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
            <CalendarRange className="w-4 h-4" /> Четверть
          </button>
          <button onClick={fetchGrades}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {classes.length === 0 && !loading && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-sm rounded-2xl p-4">
          Сначала создайте класс в разделе «Классы».
        </div>
      )}

      {showTermForm && cls && (
        <form onSubmit={addTerm} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div className="md:col-span-4 text-sm font-bold text-[#17172F]">Новая четверть · {cls.academicYear.name}</div>
          <input placeholder="Например: 1 четверть" value={termForm.name} required maxLength={64}
            onChange={e => setTermForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />
          <label className="text-xs text-slate-400">Начало
            <input type="date" value={termForm.startDate} required onChange={e => setTermForm(f => ({ ...f, startDate: e.target.value }))} className={inputCls} />
          </label>
          <label className="text-xs text-slate-400">Конец
            <input type="date" value={termForm.endDate} required onChange={e => setTermForm(f => ({ ...f, endDate: e.target.value }))} className={inputCls} />
          </label>
          <button type="submit" className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b]">Сохранить</button>
        </form>
      )}

      {cls && students.length === 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4">
          <div className="text-sm font-semibold text-[#92400E] mb-1">В классе нет учеников</div>
          <div className="text-xs text-[#92400E]">Прикрепите учеников к классу в разделе «Ученики».</div>
        </div>
      )}

      {cls && students.length > 0 && subjects.length === 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4">
          <div className="text-sm font-semibold text-[#92400E] mb-1">У класса нет предметов</div>
          <div className="text-xs text-[#92400E]">Добавьте уроки в разделе «Расписание».</div>
        </div>
      )}

      {cls && students.length > 0 && subjects.length > 0 && terms.length === 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4">
          <div className="text-sm font-semibold text-[#92400E] mb-1">Нет учебных четвертей</div>
          <div className="text-xs text-[#92400E]">Создайте четверть с помощью кнопки «Четверть» выше.</div>
        </div>
      )}

      {cls && students.length > 0 && subjects.length > 0 && terms.length > 0 && (
        <form onSubmit={addGrade} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm space-y-3">
          <div className="text-sm font-bold text-[#17172F] flex items-center gap-2"><Plus className="w-4 h-4" /> Поставить оценку</div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <Select value={form.studentId} onChange={v => setForm(f => ({ ...f, studentId: v }))} className="col-span-2">
              <option value="">Ученик…</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Select value={form.subjectId} onChange={v => setForm(f => ({ ...f, subjectId: v }))}>
              <option value="">Предмет…</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Select value={form.gradeType} onChange={v => setForm(f => ({ ...f, gradeType: v }))}>
              {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <input placeholder="Оценка (5)" value={form.value} required maxLength={32}
              onChange={e => setForm(f => ({ ...f, value: e.target.value }))} className={inputCls} />
            <input placeholder="Комментарий" value={form.comment} maxLength={500}
              onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} className={inputCls} />
          </div>
          {error && <div className="text-sm text-red-500">{error}</div>}
          <button type="submit" disabled={saving || !form.studentId || !form.subjectId}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-50 transition-all">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Поставить
          </button>
        </form>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Оценок',        value: filtered.length,                                                color: '#334155', bg: '#F1F5F9' },
          { label: 'Средний балл',  value: avg.toFixed(2),                                                 color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Пятёрок',       value: filtered.filter(g => parseFloat(g.valueDisplay) === 5).length,  color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Двоек и ниже',  value: filtered.filter(g => parseFloat(g.valueDisplay) <= 2).length,   color: '#ef4444', bg: '#FEF2F2' },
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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Оценки класса</div>
          <Select value={filterType} onChange={setFilterType} className="min-w-[160px]">
            <option value="">Все типы</option>
            {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </div>
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <BarChart3 className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Оценок пока нет</div>
          </div>
        )}
        {!loading && filtered.map(g => {
          const gc = gradeColor(g.valueDisplay)
          return (
            <div key={g.id}
              className="group grid grid-cols-[2fr_1.5fr_auto_auto_auto] gap-4 px-6 py-3 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors">
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm font-semibold text-[#17172F] truncate">{g.student.name}</div>
                {g.comment && <div className="text-xs text-slate-400 truncate">{g.comment}</div>}
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm text-slate-700 truncate">{g.subject}</div>
                <div className="text-xs text-slate-400">{new Date(g.createdAt).toLocaleDateString('ru-RU')}</div>
              </div>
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
              <button onClick={() => deleteGrade(g.id)} title="Удалить"
                className="p-1.5 self-center rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
