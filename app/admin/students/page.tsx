'use client'

import React, { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  Users, Search, RefreshCw, Loader2, GraduationCap, Hash,
  Filter, UserX, ChevronDown, Edit, Check,
} from 'lucide-react'

import AddPersonForm from '@/app/components/admin/AddPersonForm'

interface Student {
  id: string
  name: string
  firstName: string
  lastName: string
  studentCode: string
  grade: string
  gender: string
  status: string
  studentEmail: string
  class: { id: string; name: string } | null
  createdAt: string
}
interface ClassOption { id: string; name: string }

const COLORS = ['#334155','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6','#64748b','#14b8a6']
function avatarColor(name: string) {
  return COLORS[(name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % COLORS.length]
}
function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterGrade, setFilterGrade] = useState('')
  const [filterGender, setFilterGender] = useState('')
  const [classes, setClasses] = useState<ClassOption[]>([])
  const [savingId, setSavingId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/classes').then(r => r.json()).then(d => setClasses(d.classes ?? []))
  }, [])

  async function assignClass(studentId: string, classId: string) {
    setSavingId(studentId)
    try {
      const data = await fetch('/api/admin/enrollments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, classId: classId || null }),
      }).then(r => r.json())
      if (!data.success) { alert(data.message ?? 'Ошибка'); return }
      setStudents(list => list.map(st => st.id === studentId
        ? { ...st, class: classes.find(c => c.id === classId) ?? null }
        : st))
    } finally {
      setSavingId(null)
    }
  }

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (filterGrade) params.set('grade', filterGrade)
      const res = await fetch(`/api/admin/students?${params}`)
      const data = await res.json()
      if (data.success) setStudents(data.students ?? [])
    } finally {
      setLoading(false)
    }
  }, [search, filterGrade])

  useEffect(() => { fetchStudents() }, [fetchStudents])

  const grades = Array.from(new Set(students.map(s => s.grade).filter(Boolean))).sort()

  const filtered = students.filter(s => {
    if (filterGender && s.gender !== filterGender) return false
    return true
  })

  async function deactivate(id: string) {
    if (!confirm('Удалить ученика из школы? Он выйдет из класса и потеряет доступ к кабинету. Его оценки сохранятся.')) return
    await fetch(`/api/admin/students?id=${id}`, { method: 'DELETE' })
    fetchStudents()
  }

  async function approveStudent(id: string) {
    setSavingId(id)
    try {
      const response = await fetch('/api/admin/students', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'active' }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        alert(result.message ?? 'Не удалось одобрить заявку')
        return
      }
      alert(`Готово. Код ученика: ${result.studentCode}`)
      await fetchStudents()
    } finally {
      setSavingId(null)
    }
  }

  const stats = [
    { label: 'Всего учеников',  value: students.length,                                         color: '#334155', bg: '#F1F5F9' },
    { label: 'На проверке',     value: students.filter(s => s.status === 'pending').length,     color: '#d97706', bg: '#FFFBEB' },
    { label: 'Классов',         value: grades.length,                                            color: '#06b6d4', bg: '#ECFEFF' },
    { label: 'Мальчиков',       value: students.filter(s => s.gender === 'male').length,         color: '#3b82f6', bg: '#EFF6FF' },
    { label: 'Девочек',         value: students.filter(s => s.gender === 'female').length,       color: '#ec4899', bg: '#FDF2F8' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Ученики</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Всего: <span className="font-semibold text-slate-600">{students.length}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchStudents}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all"
          >
            <RefreshCw className="w-4 h-4" /> Обновить
          </button>
        </div>
      </div>

      <div><AddPersonForm kind="student" classes={classes} onAdded={() => void fetchStudents()} /></div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
        {stats.map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Users className="w-4 h-4" style={{ color }} strokeWidth={2} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchStudents()}
              placeholder="Поиск по имени, коду..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40 transition-colors"
            />
          </div>
          <div className="relative">
            <select
              value={filterGrade}
              onChange={e => setFilterGrade(e.target.value)}
              className="w-full sm:w-auto appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 transition-colors min-w-[150px]"
            >
              <option value="">Все классы</option>
              {grades.map(g => <option key={g} value={g}>{g} класс</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              value={filterGender}
              onChange={e => setFilterGender(e.target.value)}
              className="w-full sm:w-auto appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 transition-colors min-w-[130px]"
            >
              <option value="">Все</option>
              <option value="male">Мальчики</option>
              <option value="female">Девочки</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
          <button
            onClick={fetchStudents}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-colors"
          >
            <Filter className="w-4 h-4" /> Применить
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-x-auto">
        <div className="grid min-w-[860px] grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Ученик', 'Класс', 'Код', 'Пол', ''].map(h => (
            <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Загрузка...</span>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Users className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">
              {students.length === 0 ? 'Ученики не зарегистрированы' : 'Ничего не найдено'}
            </div>
          </div>
        )}

        {!loading && filtered.map((s) => (
          <div key={s.id}
            className="grid min-w-[860px] grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                style={{ background: avatarColor(s.name) }}
              >
                {initials(s.name)}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#17172F] truncate">{s.name}</div>
                <div className="text-xs text-slate-400 truncate">{s.studentEmail || `Зарег. ${new Date(s.createdAt).toLocaleDateString('ru-RU')}`}</div>
                {s.status === 'pending' && <span className="mt-1 inline-flex w-fit rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">Ожидает проверки</span>}
                {s.status === 'inactive' && <span className="mt-1 inline-flex w-fit rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">Удалён</span>}
              </div>
            </div>
            <div className="flex flex-col justify-center gap-0.5 min-w-0">
              <div className="relative">
                <select
                  value={s.class?.id ?? ''}
                  disabled={savingId === s.id}
                  onChange={e => assignClass(s.id, e.target.value)}
                  className="w-full appearance-none pl-2.5 pr-7 py-1.5 rounded-lg text-xs font-bold outline-none border disabled:opacity-50"
                  style={s.class
                    ? { background: '#F1F5F9', color: '#334155', borderColor: '#334155' + '33' }
                    : { background: '#FFFBEB', color: '#92400E', borderColor: '#FDE68A' }}
                  title="Класс ученика: определяет его расписание и оценки"
                >
                  <option value="">Не прикреплён</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-60" />
              </div>
              {s.grade && (
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                  <GraduationCap className="w-3 h-3" />в анкете: {s.grade} кл.
                </span>
              )}
            </div>
            <div className="flex items-center">
              {s.studentCode
                ? <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold" style={{ background: '#F0FDF4', color: '#16a34a' }}>
                    <Hash className="w-3 h-3" />{s.studentCode}
                  </span>
                : <span className="text-xs text-slate-300">—</span>}
            </div>
            <div className="flex items-center text-xs font-semibold text-slate-500">
              {s.gender === 'male' ? '👦 Мальчик' : s.gender === 'female' ? '👧 Девочка' : '—'}
            </div>
            <div className="flex items-center gap-2">
              {s.status !== 'active' && <button onClick={() => void approveStudent(s.id)} disabled={savingId === s.id} title={s.status === 'inactive' ? 'Вернуть ученика' : 'Одобрить заявку и выдать код'}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"><Check className="h-3.5 w-3.5" />{s.status === 'inactive' ? 'Вернуть' : 'Одобрить'}</button>}
              <Link
                href={`/admin/students/${s.id}`}
                className="p-1.5 rounded-lg text-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                title="Управление учеником"
              >
                <Edit className="w-4 h-4" />
              </Link>
              {s.status !== 'inactive' && <button onClick={() => deactivate(s.id)} title="Удалить ученика" aria-label={`Удалить ученика ${s.name}`}
                className="p-1.5 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors">
                <UserX className="w-4 h-4" />
              </button>}
            </div>
          </div>
        ))}

        {!loading && filtered.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8]">
            <span className="text-xs text-slate-400">Показано {filtered.length} из {students.length}</span>
          </div>
        )}
      </div>

      {/* Class breakdown */}
      {!loading && grades.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
          <h2 className="text-sm font-black text-[#17172F] mb-4">Распределение по классам</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {grades.map(grade => {
              const count = students.filter(s => s.grade === grade).length
              const pct = Math.round((count / students.length) * 100)
              return (
                <button key={grade}
                  onClick={() => setFilterGrade(filterGrade === grade ? '' : grade)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all hover:scale-[1.02] ${
                    filterGrade === grade
                      ? 'bg-[#F1F5F9] border-[#334155]/30 text-[#334155]'
                      : 'bg-[#F7F8FC] border-[#EEF0F8] text-slate-600 hover:border-[#334155]/20'
                  }`}
                >
                  <div>
                    <div className="text-sm font-black">{grade} класс</div>
                    <div className="text-xs opacity-60">{count} уч. · {pct}%</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
