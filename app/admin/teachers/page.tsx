'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { BookOpen, Search, RefreshCw, Loader2, Award, Phone, Mail, Check, Trash2, UserX } from 'lucide-react'

import AddPersonForm from '@/app/components/admin/AddPersonForm'

interface Teacher {
  id: string; name: string; subject: string; department: string;
  status: string; experienceYears: number; category: string;
  phone: string; email: string; teachingClass: string; hireDate: string; createdAt: string
}

const COLORS = ['#334155','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6']
function avatarColor(name: string) { return COLORS[(name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % COLORS.length] }
function initials(name: string) { return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() }

const CATEGORY_BADGE: Record<string, { bg: string; color: string }> = {
  'Высшая категория': { bg: '#FEF3C7', color: '#d97706' },
  'I категория':      { bg: '#F1F5F9', color: '#334155' },
  'II категория':     { bg: '#EFF6FF', color: '#3b82f6' },
}

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const fetchTeachers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const res = await fetch(`/api/admin/teachers?${params}`)
      const data = await res.json()
      if (data.success) setTeachers(data.teachers ?? [])
    } finally {
      setLoading(false)
    }
  }, [search])

  async function setTeacherStatus(teacher: Teacher) {
    const status = teacher.status === 'active' ? 'inactive' : 'active'
    const response = await fetch('/api/admin/teachers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: teacher.id, status }) })
    const result = await response.json()
    if (response.ok && result.success) await fetchTeachers()
  }

  async function removeTeacher(teacher: Teacher) {
    if (!confirm(`Удалить учителя ${teacher.name}?`)) return
    const result = await fetch(`/api/admin/teachers?id=${teacher.id}`, { method: 'DELETE' }).then(r => r.json()).catch(() => ({ success: false, message: 'Нет соединения с сервером' }))
    if (!result.success) { alert(result.message ?? 'Не удалось удалить'); return }
    if (result.deactivated) alert('За учителем закреплены предметы, уроки или задания, поэтому он отключён, а не стёрт: оценки учеников сохранились. Передайте его предметы другому учителю в разделе «Закрепление учителей».')
    await fetchTeachers()
  }

  useEffect(() => { fetchTeachers() }, [fetchTeachers])

  const subjects = Array.from(new Set(teachers.map(t => t.subject).filter(Boolean))).sort()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Учителя</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Всего: <span className="font-semibold text-slate-600">{teachers.length}</span>
          </p>
        </div>
        <button onClick={fetchTeachers}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      <div><AddPersonForm kind="teacher" onAdded={() => void fetchTeachers()} /></div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего учителей',   value: teachers.length,                                               color: '#334155', bg: '#F1F5F9' },
          { label: 'Предметов',        value: subjects.length,                                                color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Высш. категория',  value: teachers.filter(t => t.category === 'Высшая категория').length, color: '#d97706', bg: '#FEF9C3' },
          { label: 'I категория',      value: teachers.filter(t => t.category === 'I категория').length,      color: '#3b82f6', bg: '#EFF6FF' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <BookOpen className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchTeachers()}
              placeholder="Поиск по имени или предмету..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40 transition-colors" />
          </div>
          <button onClick={fetchTeachers}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-colors">
            Найти
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading && Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm animate-pulse">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
        {!loading && teachers.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-400">
            <BookOpen className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Учителя не найдены</div>
          </div>
        )}
        {!loading && teachers.map((t) => {
          const badge = CATEGORY_BADGE[t.category] ?? { bg: '#F7F8FC', color: '#64748b' }
          return (
            <div key={t.id} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-md hover:border-[#334155]/20 transition-all">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0"
                  style={{ background: avatarColor(t.name) }}>
                  {initials(t.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-[#17172F] truncate">{t.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">{t.subject || 'Предмет не указан'}</div>
                </div>
              </div>
              <div className="space-y-2">
                {t.category && (
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 flex-shrink-0" style={{ color: badge.color }} />
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: badge.bg, color: badge.color }}>
                      {t.category}
                    </span>
                  </div>
                )}
                {t.experienceYears > 0 && (
                  <div className="text-xs text-slate-500">
                    Стаж: <span className="font-semibold">{t.experienceYears} лет</span>
                  </div>
                )}
                {t.teachingClass && <div className="text-xs text-slate-500">Классы: <span className="font-semibold">{t.teachingClass}</span></div>}
                {t.phone && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Phone className="w-3 h-3" />{t.phone}
                  </div>
                )}
                {t.email && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate">
                    <Mail className="w-3 h-3 flex-shrink-0" /><span className="truncate">{t.email}</span>
                  </div>
                )}
              </div>
              <div className="mt-3 pt-3 border-t border-[#F7F8FC] flex flex-wrap items-center justify-between gap-2">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${t.status === 'active' ? 'bg-[#ECFDF5] text-[#16a34a]' : t.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                  {t.status === 'active' ? 'Активен' : t.status === 'pending' ? 'Ожидает проверки' : 'Отключён'}
                </span>
                <button onClick={() => void setTeacherStatus(t)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  {t.status === 'active' ? <><UserX className="h-3.5 w-3.5" />Отключить</> : <><Check className="h-3.5 w-3.5" />Одобрить</>}
                </button>
                <button onClick={() => void removeTeacher(t)} aria-label={`Удалить учителя ${t.name}`} title="Удалить" className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                {t.hireDate && (
                  <span className="text-xs text-slate-400">
                    с {new Date(t.hireDate).toLocaleDateString('ru-RU', { year: 'numeric', month: 'short' })}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
