'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Clock, Loader2, Plus, Trash2, ChevronDown, CalendarDays } from 'lucide-react'

interface ClassItem { id: string; name: string }
interface Option { id: string; name: string }
interface LessonItem {
  id: string; dayOfWeek: number; startTime: string; endTime: string
  subject: { id: string; name: string }; teacher: { id: string; name: string }; room: string
}

const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']

const inputCls =
  'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

function Select({ value, onChange, children, className = '' }: {
  value: string; onChange: (v: string) => void; children: React.ReactNode; className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <select value={value} onChange={e => onChange(e.target.value)} className={`${inputCls} appearance-none pr-8`}>
        {children}
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
    </div>
  )
}

export default function SchedulePage() {
  const [classes, setClasses]   = useState<ClassItem[]>([])
  const [subjects, setSubjects] = useState<Option[]>([])
  const [teachers, setTeachers] = useState<Option[]>([])
  const [classId, setClassId]   = useState('')
  const [lessons, setLessons]   = useState<LessonItem[]>([])
  const [reload, setReload]     = useState(0)
  const [loadedKey, setLoadedKey] = useState('')
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')
  const [form, setForm] = useState({ dayOfWeek: '1', startTime: '08:00', endTime: '08:45', subjectId: '', teacherId: '', room: '' })

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/classes').then(r => r.json()),
      fetch('/api/admin/subjects').then(r => r.json()),
      fetch('/api/admin/teachers').then(r => r.json()),
    ]).then(([c, s, t]) => {
      const cls: ClassItem[] = c.classes ?? []
      setClasses(cls)
      setSubjects((s.subjects ?? []).filter((x: { isActive: boolean }) => x.isActive !== false))
      setTeachers(t.teachers ?? [])
      if (cls[0]) setClassId(cur => cur || cls[0].id)
    }).catch(() => setError('Не удалось загрузить справочники'))
  }, [])

  const fetchLessons = useCallback(() => setReload(n => n + 1), [])
  const key = `${classId}|${reload}`
  const loading = !!classId && !loadedKey.startsWith(`${classId}|`)

  useEffect(() => {
    if (!classId) return
    let ignore = false
    fetch(`/api/admin/schedule?classId=${classId}`).then(r => r.json())
      .then(d => { if (!ignore) { setLessons(d.lessons ?? []); setLoadedKey(key) } })
    return () => { ignore = true }
  }, [classId, key])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.subjectId || !form.teacherId) { setError('Выберите предмет и учителя'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, classId, dayOfWeek: Number(form.dayOfWeek) }),
      })
      const data = await res.json()
      if (!data.success) { setError(data.message ?? 'Ошибка'); return }
      // следующий урок того же дня — сразу после этого
      setForm(f => ({ ...f, startTime: f.endTime, endTime: addMinutes(f.endTime, 45), room: '' }))
      fetchLessons()
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить урок из расписания?')) return
    await fetch(`/api/admin/schedule?id=${id}`, { method: 'DELETE' })
    fetchLessons()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Расписание</h1>
          <p className="text-sm text-slate-400 mt-0.5">Недельное расписание класса — ученики видят его в своём кабинете</p>
        </div>
        <Select value={classId} onChange={setClassId} className="min-w-[200px]">
          {classes.length === 0 && <option value="">Нет классов</option>}
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </div>

      {classes.length === 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-sm rounded-2xl p-4">
          Сначала создайте класс в разделе «Классы».
        </div>
      )}

      {classId && (
        <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm space-y-3">
          <div className="text-sm font-bold text-[#17172F] flex items-center gap-2"><Plus className="w-4 h-4" /> Добавить урок</div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <Select value={form.dayOfWeek} onChange={v => setForm(f => ({ ...f, dayOfWeek: v }))}>
              {DAYS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}
            </Select>
            <input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} className={inputCls} required />
            <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} className={inputCls} required />
            <Select value={form.subjectId} onChange={v => setForm(f => ({ ...f, subjectId: v }))}>
              <option value="">Предмет…</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Select value={form.teacherId} onChange={v => setForm(f => ({ ...f, teacherId: v }))}>
              <option value="">Учитель…</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <input placeholder="Кабинет" value={form.room} maxLength={32}
              onChange={e => setForm(f => ({ ...f, room: e.target.value }))} className={inputCls} />
          </div>
          {error && <div className="text-sm text-red-500">{error}</div>}
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-60 transition-all">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Добавить
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
        </div>
      ) : classId && (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {DAYS.map((day, i) => {
            const dayLessons = lessons.filter(l => l.dayOfWeek === i + 1)
            return (
              <div key={day} className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-[#F7F8FC] border-b border-[#EEF0F8] flex items-center justify-between">
                  <span className="text-sm font-black text-[#17172F]">{day}</span>
                  <span className="text-xs text-slate-400">{dayLessons.length} ур.</span>
                </div>
                {dayLessons.length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-slate-300">
                    <CalendarDays className="w-6 h-6 mb-1" /><span className="text-xs">Нет уроков</span>
                  </div>
                ) : dayLessons.map(l => (
                  <div key={l.id} className="group flex items-center gap-3 px-4 py-2.5 border-b border-[#F7F8FC] last:border-0">
                    <div className="flex items-center gap-1 text-xs font-mono text-[#334155] w-[92px] flex-shrink-0">
                      <Clock className="w-3 h-3" />{l.startTime}–{l.endTime}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#17172F] truncate">{l.subject.name}</div>
                      <div className="text-xs text-slate-400 truncate">{l.teacher.name}{l.room ? ` · каб. ${l.room}` : ''}</div>
                    </div>
                    <button onClick={() => handleDelete(l.id)} title="Удалить"
                      className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function addMinutes(hhmm: string, min: number): string {
  const [h, m] = hhmm.split(':').map(Number)
  const t = (h * 60 + m + min) % (24 * 60)
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}
