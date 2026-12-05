'use client'

import React, { useEffect, useState } from 'react'
import {
  GraduationCap, Users, BookOpen, Search,
  Hash, ChevronRight, RefreshCw, Loader2, UserCheck,
} from 'lucide-react'

interface Student {
  id: string
  name: string
  studentCode: string
  grade: string
  gender: string
  createdAt: string
}

export default function AdminDashboardPage() {
  const [students,     setStudents]     = useState<Student[]>([])
  const [loading,      setLoading]      = useState(true)
  const [search,       setSearch]       = useState('')
  const [filterGrade,  setFilterGrade]  = useState('')

  async function fetchStudents() {
    setLoading(true)
    try {
      const res  = await fetch('/api/register/student')
      const data = await res.json()
      if (data.success) setStudents(data.students ?? [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStudents() }, [])

  /* Derived lists */
  const grades = Array.from(new Set(students.map(s => s.grade).filter(Boolean))).sort()

  const filtered = students.filter(s => {
    const matchSearch = !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentCode.toLowerCase().includes(search.toLowerCase()) ||
      s.grade.toLowerCase().includes(search.toLowerCase())
    const matchGrade = !filterGrade || s.grade === filterGrade
    return matchSearch && matchGrade
  })

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Ученики</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Всего: <span className="font-semibold text-slate-600">{students.length}</span>
            {filterGrade && ` · Класс: ${filterGrade}`}
          </p>
        </div>
        <button
          onClick={fetchStudents}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Обновить
        </button>
      </div>

      {/* Quick stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего учеников', value: students.length, icon: Users,       color: '#334155', bg: '#F1F5F9' },
          { label: 'Классов',        value: grades.length,   icon: BookOpen,     color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Мальчиков',      value: students.filter(s => s.gender === 'male').length,   icon: UserCheck, color: '#3b82f6', bg: '#EFF6FF' },
          { label: 'Девочек',        value: students.filter(s => s.gender === 'female').length, icon: UserCheck, color: '#ec4899', bg: '#FDF2F8' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Icon className="w-4.5 h-4.5" style={{ color }} strokeWidth={2} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Поиск по имени, коду или классу..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40 transition-colors"
            />
          </div>
          {/* Grade filter */}
          <select
            value={filterGrade}
            onChange={e => setFilterGrade(e.target.value)}
            className="px-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 transition-colors min-w-[160px]"
          >
            <option value="">Все классы</option>
            {grades.map(g => (
              <option key={g} value={g}>{g} класс</option>
            ))}
          </select>
        </div>
      </div>

      {/* Students table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Ученик</div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Класс</div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Код / ID</div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Пол</div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Загрузка учеников...</span>
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Users className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">
              {students.length === 0 ? 'Ученики ещё не зарегистрированы' : 'Ничего не найдено'}
            </div>
            {search && (
              <button onClick={() => setSearch('')} className="mt-2 text-xs text-[#334155] hover:underline">
                Сбросить поиск
              </button>
            )}
          </div>
        )}

        {/* Rows */}
        {!loading && filtered.map((student, i) => {
          const initials = student.name.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
          const COLORS = ['#334155','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6','#64748b','#14b8a6']
          const color = COLORS[(student.name.charCodeAt(0) + (student.name.charCodeAt(1) || 0)) % COLORS.length]

          return (
            <div
              key={student.id}
              className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors group"
            >
              {/* Name + initials avatar */}
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-sm"
                  style={{ background: color }}
                >
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#17172F] truncate">{student.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Зарег. {new Date(student.createdAt).toLocaleDateString('ru-RU')}
                  </div>
                </div>
              </div>

              {/* Grade */}
              <div className="flex items-center">
                {student.grade ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold"
                    style={{ background: '#F1F5F9', color: '#334155' }}>
                    <GraduationCap className="w-3 h-3" />
                    {student.grade} класс
                  </span>
                ) : (
                  <span className="text-xs text-slate-300">—</span>
                )}
              </div>

              {/* Code */}
              <div className="flex items-center">
                {student.studentCode ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold"
                    style={{ background: '#F0FDF4', color: '#16a34a' }}>
                    <Hash className="w-3 h-3" />
                    {student.studentCode}
                  </span>
                ) : (
                  <span className="text-xs text-slate-300">—</span>
                )}
              </div>

              {/* Gender */}
              <div className="flex items-center">
                {student.gender ? (
                  <span className="text-xs font-semibold text-slate-500">
                    {student.gender === 'male' ? '👦 Мальчик' : student.gender === 'female' ? '👧 Девочка' : '—'}
                  </span>
                ) : (
                  <span className="text-xs text-slate-300">—</span>
                )}
              </div>
            </div>
          )
        })}

        {/* Footer count */}
        {!loading && filtered.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8] flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Показано {filtered.length} из {students.length}
            </span>
            {filterGrade && (
              <button
                onClick={() => setFilterGrade('')}
                className="text-xs text-[#334155] hover:underline font-semibold"
              >
                Сбросить фильтр
              </button>
            )}
          </div>
        )}
      </div>

      {/* Stats breakdown by class */}
      {!loading && grades.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
          <h2 className="text-sm font-black text-[#17172F] mb-4">Распределение по классам</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {grades.map(grade => {
              const count = students.filter(s => s.grade === grade).length
              const pct   = Math.round((count / students.length) * 100)
              return (
                <button
                  key={grade}
                  onClick={() => setFilterGrade(filterGrade === grade ? '' : grade)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all hover:scale-[1.02] ${
                    filterGrade === grade
                      ? 'bg-[#F1F5F9] border-[#334155]/30 text-[#334155]'
                      : 'bg-[#F7F8FC] border-[#EEF0F8] text-slate-600 hover:border-[#334155]/20'
                  }`}
                >
                  <div>
                    <div className="text-sm font-black">{grade} класс</div>
                    <div className="text-xs opacity-60 mt-0.5">{count} уч. · {pct}%</div>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
