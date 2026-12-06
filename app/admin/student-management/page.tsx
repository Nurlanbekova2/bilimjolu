'use client'

import React, { useEffect, useState, useCallback } from 'react'
import {
  Users, Trophy, BookCheck, TrendingUp, Award, Star,
  ChevronDown, Loader2, Plus, Pencil, Trash2, X, Search,
  FileText, AlertTriangle, CheckCircle, GraduationCap, Target
} from 'lucide-react'
import { BadgeIcon } from '@/components/BadgeIcon'

// ============================================================================
// ТИПЫ
// ============================================================================

type L10n = { ru: string; kg?: string; en?: string }

interface Student {
  id: string
  name: string
  studentCode: string
  class: { id: string; name: string } | null
}

interface Badge {
  id: string
  name: L10n
  description: L10n | null
  icon: string
  color: string
  isActive: boolean
  awardedCount: number
}

interface BehaviorNote {
  id: string
  studentId: string
  category: string
  title: string
  description: string | null
  visibleToParents: boolean
  createdAt: string
  student: { id: string; name: string; studentCode: string }
}

interface GradeStats {
  studentId: string
  studentName: string
  studentCode: string
  className: string | null
  averageGrade: number
  totalGrades: number
  excellentCount: number
  goodCount: number
  satisfactoryCount: number
  unsatisfactoryCount: number
}

interface RegulationRule {
  id: string
  title: string
  description: string
  category: string
  severity: 'info' | 'warning' | 'critical'
  isActive: boolean
  classId?: string | null
  className?: string
  createdAt: string
}

// ============================================================================
// КОНСТАНТЫ
// ============================================================================

const BEHAVIOR_CATEGORIES = [
  { value: 'positive', label: 'Положительное поведение', color: '#16a34a', bg: '#F0FDF4' },
  { value: 'negative', label: 'Нарушение', color: '#ef4444', bg: '#FEF2F2' },
  { value: 'neutral', label: 'Замечание', color: '#f59e0b', bg: '#FFFBEB' },
]

const REGULATION_CATEGORIES = [
  { value: 'attendance', label: 'Посещаемость', icon: '📅' },
  { value: 'behavior', label: 'Поведение', icon: '🤝' },
  { value: 'uniform', label: 'Форма', icon: '👔' },
  { value: 'homework', label: 'Домашние задания', icon: '📚' },
  { value: 'general', label: 'Общие правила', icon: '📋' },
]

const TAB_ITEMS = [
  { id: 'actions', label: 'Действия', icon: Target },
  { id: 'performance', label: 'Успеваемость', icon: TrendingUp },
  { id: 'behavior', label: 'Поведение', icon: FileText },
  { id: 'achievements', label: 'Достижения', icon: Trophy },
  { id: 'regulations', label: 'Регламенты', icon: BookCheck },
]

const inputCls = 'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

// ============================================================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================================================

export default function StudentManagementPage() {
  const [activeTab, setActiveTab] = useState('actions')

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Управление учениками</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Успеваемость, поведение, достижения и регламенты
        </p>
      </div>

      {/* Вкладки */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-1.5 inline-flex gap-1">
        {TAB_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === id
                ? 'bg-[#334155] text-white'
                : 'text-slate-500 hover:text-[#334155] hover:bg-[#F7F8FC]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Контент вкладок */}
      {activeTab === 'actions' && <ActionsTab />}
      {activeTab === 'performance' && <PerformanceTab />}
      {activeTab === 'behavior' && <BehaviorTab />}
      {activeTab === 'achievements' && <AchievementsTab />}
      {activeTab === 'regulations' && <RegulationsTab />}
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: ДЕЙСТВИЯ (НОВОЕ!)
// ============================================================================

function ActionsTab() {
  const [students, setStudents] = useState<Student[]>([])
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([])
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedStudent, setSelectedStudent] = useState('')
  const [loading, setLoading] = useState(false)
  
  // XP Management
  const [xpAmount, setXpAmount] = useState('')
  const [xpReason, setXpReason] = useState('')
  const [xpLoading, setXpLoading] = useState(false)
  
  // Message
  const [messageTitle, setMessageTitle] = useState('')
  const [messageContent, setMessageContent] = useState('')
  const [messageLoading, setMessageLoading] = useState(false)

  useEffect(() => {
    fetch('/api/admin/classes').then(r => r.json()).then(d => setClasses(d.classes ?? []))
  }, [])

  async function loadClassStudents(classId: string) {
    if (!classId) {
      setStudents([])
      setSelectedStudent('')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/students?classId=${classId}`)
      const data = await res.json()
      if (data.success) {
        setStudents(data.students || [])
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleAddXP() {
    if (!selectedStudent || !xpAmount) {
      alert('Выберите ученика и укажите количество XP')
      return
    }
    
    setXpLoading(true)
    try {
      const res = await fetch('/api/admin/update-xp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudent,
          xpChange: parseInt(xpAmount),
          reason: xpReason || 'Выдано администратором',
        }),
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ XP успешно добавлено!')
        setXpAmount('')
        setXpReason('')
      } else {
        alert('❌ Ошибка: ' + data.message)
      }
    } finally {
      setXpLoading(false)
    }
  }

  async function handleSendMessage() {
    if (!selectedStudent || !messageTitle || !messageContent) {
      alert('Заполните все поля')
      return
    }
    
    setMessageLoading(true)
    try {
      const res = await fetch('/api/admin/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudent,
          title: messageTitle,
          content: messageContent,
        }),
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ Сообщение отправлено!')
        setMessageTitle('')
        setMessageContent('')
      } else {
        alert('❌ Ошибка: ' + data.message)
      }
    } finally {
      setMessageLoading(false)
    }
  }

  const selectedStudentData = students.find(s => s.id === selectedStudent)

  return (
    <div className="space-y-6">
      {/* Выбор класса и ученика */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm">
        <h3 className="text-base font-black text-[#17172F] mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Выбор ученика
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Класс</label>
            <div className="relative">
              <select
                value={selectedClass}
                onChange={e => {
                  setSelectedClass(e.target.value)
                  loadClassStudents(e.target.value)
                }}
                className={inputCls}
              >
                <option value="">Выберите класс</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Ученик</label>
            <div className="relative">
              <select
                value={selectedStudent}
                onChange={e => setSelectedStudent(e.target.value)}
                disabled={!selectedClass || loading}
                className={inputCls}
              >
                <option value="">Выберите ученика</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.studentCode})</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
        
        {selectedStudentData && (
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black">
                {selectedStudentData.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="font-black text-[#17172F]">{selectedStudentData.name}</div>
                <div className="text-sm text-slate-500">{selectedStudentData.class?.name} • {selectedStudentData.studentCode}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Добавить XP */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm">
        <h3 className="text-base font-black text-[#17172F] mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500" />
          Изменить XP (баллы опыта)
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Количество XP</label>
            <input
              type="number"
              value={xpAmount}
              onChange={e => setXpAmount(e.target.value)}
              placeholder="Например: 100 (или -50 для снятия)"
              className={inputCls}
              disabled={!selectedStudent}
            />
            <p className="text-xs text-slate-400 mt-1">Положительное число — добавить, отрицательное — снять</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Причина (необязательно)</label>
            <input
              value={xpReason}
              onChange={e => setXpReason(e.target.value)}
              placeholder="За что выданы баллы?"
              className={inputCls}
              disabled={!selectedStudent}
            />
          </div>
          <button
            onClick={handleAddXP}
            disabled={!selectedStudent || !xpAmount || xpLoading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold py-3 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {xpLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Обновление...
              </>
            ) : (
              <>
                <Star className="w-4 h-4" />
                Изменить XP
              </>
            )}
          </button>
        </div>
      </div>

      {/* Написать сообщение */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm">
        <h3 className="text-base font-black text-[#17172F] mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-500" />
          Написать сообщение ученику
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Заголовок</label>
            <input
              value={messageTitle}
              onChange={e => setMessageTitle(e.target.value)}
              placeholder="Например: Поздравляем с достижением!"
              className={inputCls}
              disabled={!selectedStudent}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Сообщение</label>
            <textarea
              value={messageContent}
              onChange={e => setMessageContent(e.target.value)}
              placeholder="Напишите сообщение ученику..."
              rows={4}
              className={inputCls}
              disabled={!selectedStudent}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!selectedStudent || !messageTitle || !messageContent || messageLoading}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold py-3 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {messageLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Отправка...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                Отправить сообщение
              </>
            )}
          </button>
        </div>
      </div>

      {/* Подсказка */}
      {!selectedStudent && (
        <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl border border-slate-200 p-6 text-center">
          <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-500 font-semibold">
            Выберите класс и ученика, чтобы начать работу
          </p>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: УСПЕВАЕМОСТЬ
// ============================================================================

function PerformanceTab() {
  const [stats, setStats] = useState<GradeStats[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([])

  useEffect(() => {
    fetch('/api/admin/classes').then(r => r.json()).then(d => setClasses(d.classes ?? []))
  }, [])

  const fetchStats = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (filterClass) params.set('classId', filterClass)
      const res = await fetch(`/api/admin/performance-stats?${params}`)
      const data = await res.json()
      if (data.success) setStats(data.stats ?? [])
    } finally {
      setLoading(false)
    }
  }, [search, filterClass])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const filtered = stats.filter(s => {
    if (search && !s.studentName.toLowerCase().includes(search.toLowerCase()) && !s.studentCode?.includes(search)) {
      return false
    }
    return true
  })

  return (
    <div className="space-y-4">
      {/* Фильтры */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Поиск ученика..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40"
            />
          </div>
          <div className="relative">
            <select
              value={filterClass}
              onChange={e => setFilterClass(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[150px]"
            >
              <option value="">Все классы</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Отличников" value={filtered.filter(s => s.averageGrade >= 4.5).length} color="#16a34a" bg="#F0FDF4" icon={Star} />
        <StatCard label="Хорошистов" value={filtered.filter(s => s.averageGrade >= 3.5 && s.averageGrade < 4.5).length} color="#3b82f6" bg="#EFF6FF" icon={TrendingUp} />
        <StatCard label="Средний балл" value={filtered.length ? (filtered.reduce((sum, s) => sum + s.averageGrade, 0) / filtered.length).toFixed(2) : '—'} color="#f59e0b" bg="#FFFBEB" icon={Target} />
        <StatCard label="Всего оценок" value={filtered.reduce((sum, s) => sum + s.totalGrades, 0)} color="#334155" bg="#F1F5F9" icon={GraduationCap} />
      </div>

      {/* Таблица */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Ученик', 'Класс', 'Средний балл', 'Всего оценок', 'Успеваемость'].map(h => (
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
            <div className="text-sm font-semibold">Нет данных</div>
          </div>
        )}

        {!loading && filtered.map(s => {
          const performance = s.averageGrade >= 4.5 ? 'excellent' : s.averageGrade >= 3.5 ? 'good' : s.averageGrade >= 3 ? 'satisfactory' : 'unsatisfactory'
          const performanceConfig = {
            excellent: { label: 'Отлично', color: '#16a34a', bg: '#F0FDF4' },
            good: { label: 'Хорошо', color: '#3b82f6', bg: '#EFF6FF' },
            satisfactory: { label: 'Удовл.', color: '#f59e0b', bg: '#FFFBEB' },
            unsatisfactory: { label: 'Неудовл.', color: '#ef4444', bg: '#FEF2F2' },
          }[performance]

          return (
            <div key={s.studentId} className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF]">
              <div className="flex flex-col justify-center">
                <div className="text-sm font-bold text-[#17172F]">{s.studentName}</div>
                <div className="text-xs text-slate-400">{s.studentCode || '—'}</div>
              </div>
              <div className="flex items-center text-sm text-slate-600">
                {s.className || <span className="text-slate-300">—</span>}
              </div>
              <div className="flex items-center">
                <span className="text-lg font-black text-[#17172F]">{s.averageGrade.toFixed(2)}</span>
              </div>
              <div className="flex items-center text-sm font-semibold text-slate-500">
                {s.totalGrades}
              </div>
              <div className="flex items-center">
                <span
                  className="inline-flex px-2.5 py-1 rounded-lg text-xs font-bold"
                  style={{ background: performanceConfig.bg, color: performanceConfig.color }}
                >
                  {performanceConfig.label}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: ПОВЕДЕНИЕ
// ============================================================================

function BehaviorTab() {
  const [notes, setNotes] = useState<BehaviorNote[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    studentId: '', category: 'neutral', title: '', description: '', visibleToParents: true,
  })
  const [saving, setSaving] = useState(false)
  const [filterCategory, setFilterCategory] = useState('')

  const fetchNotes = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterCategory) params.set('category', filterCategory)
      const res = await fetch(`/api/admin/behavior-notes?${params}`)
      const data = await res.json()
      if (data.success) setNotes(data.notes ?? [])
    } finally {
      setLoading(false)
    }
  }, [filterCategory])

  useEffect(() => {
    fetchNotes()
    fetch('/api/admin/students').then(r => r.json()).then(d => setStudents(d.students ?? []))
  }, [fetchNotes])

  function openNew() {
    setEditingId(null)
    setForm({ studentId: '', category: 'neutral', title: '', description: '', visibleToParents: true })
    setShowForm(true)
  }

  function openEdit(note: BehaviorNote) {
    setEditingId(note.id)
    setForm({
      studentId: note.studentId,
      category: note.category,
      title: note.title,
      description: note.description || '',
      visibleToParents: note.visibleToParents,
    })
    setShowForm(true)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, ...(editingId ? { id: editingId } : {}) }
      const res = await fetch('/api/admin/behavior-notes', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then(r => r.json())
      if (!res.success) {
        alert(res.message ?? 'Ошибка')
        return
      }
      setShowForm(false)
      fetchNotes()
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Удалить запись о поведении?')) return
    await fetch(`/api/admin/behavior-notes?id=${id}`, { method: 'DELETE' })
    fetchNotes()
  }

  return (
    <div className="space-y-4">
      {/* Фильтры и кнопка */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative">
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-white border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[200px]"
          >
            <option value="">Все категории</option>
            {BEHAVIOR_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b]"
        >
          <Plus className="w-4 h-4" /> Добавить запись
        </button>
      </div>

      {/* Форма */}
      {showForm && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold text-[#17172F]">{editingId ? 'Редактировать' : 'Новая запись'}</div>
            <button type="button" onClick={() => setShowForm(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <select required value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} className={`${inputCls} appearance-none pr-8`}>
                <option value="">Выберите ученика *</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}{s.class ? ` · ${s.class.name}` : ''}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={`${inputCls} appearance-none pr-8`}>
                {BEHAVIOR_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <input required placeholder="Заголовок *" maxLength={200} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} />
          <textarea placeholder="Описание (необязательно)" maxLength={1000} rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={inputCls} />
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.visibleToParents} onChange={e => setForm(f => ({ ...f, visibleToParents: e.target.checked }))} />
            Видно родителям
          </label>
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить
          </button>
        </form>
      )}

      {/* Список */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Загрузка...</span>
          </div>
        )}

        {!loading && notes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <FileText className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Записей пока нет</div>
          </div>
        )}

        {!loading && notes.map(note => {
          const cat = BEHAVIOR_CATEGORIES.find(c => c.value === note.category) ?? BEHAVIOR_CATEGORIES[1]
          return (
            <div key={note.id} className="flex items-start gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF]">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: cat.bg }}>
                <FileText className="w-5 h-5" style={{ color: cat.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-black text-[#17172F]">{note.student.name}</span>
                  <span className="text-xs text-slate-400">· {note.student.studentCode}</span>
                  <span className="inline-flex px-2 py-0.5 rounded-lg text-xs font-bold" style={{ background: cat.bg, color: cat.color }}>
                    {cat.label}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-700 mb-1">{note.title}</div>
                {note.description && <div className="text-xs text-slate-400 line-clamp-2">{note.description}</div>}
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                  <span>{new Date(note.createdAt).toLocaleDateString('ru-RU')}</span>
                  {!note.visibleToParents && <span className="text-amber-600">🔒 Скрыто от родителей</span>}
                </div>
              </div>
              <button onClick={() => openEdit(note)} title="Изменить" className="p-1.5 rounded-lg text-slate-300 hover:text-[#334155] hover:bg-[#F1F5F9]">
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={() => remove(note.id)} title="Удалить" className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: ДОСТИЖЕНИЯ
// ============================================================================

function AchievementsTab() {
  const [badges, setBadges] = useState<Badge[]>([])
  const [loading, setLoading] = useState(true)
  const [showAwardModal, setShowAwardModal] = useState(false)
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null)
  const [classes, setClasses] = useState<{ id: string; name: string; studentCount?: number }[]>([])
  const [selectedClass, setSelectedClass] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [awardNote, setAwardNote] = useState('')
  const [awarding, setAwarding] = useState(false)

  useEffect(() => {
    fetch('/api/admin/badges').then(r => r.json())
      .then(d => setBadges(d.badges ?? []))
      .finally(() => setLoading(false))
    
    fetch('/api/admin/classes').then(r => r.json())
      .then(d => setClasses(d.classes ?? []))
  }, [])

  async function loadClassStudents(classId: string) {
    if (!classId) {
      setStudents([])
      return
    }
    const res = await fetch(`/api/admin/students?classId=${classId}`)
    const data = await res.json()
    if (data.success) {
      setStudents(data.students || [])
    }
  }

  function openAwardModal(badge: Badge) {
    setSelectedBadge(badge)
    setSelectedClass('')
    setSelectedStudents([])
    setAwardNote('')
    setStudents([])
    setShowAwardModal(true)
  }

  function toggleStudent(studentId: string) {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    )
  }

  function toggleAllStudents() {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([])
    } else {
      setSelectedStudents(students.map(s => s.id))
    }
  }

  async function awardBadges() {
    if (!selectedBadge || selectedStudents.length === 0) return
    
    setAwarding(true)
    try {
      const promises = selectedStudents.map(studentId =>
        fetch('/api/admin/badges/awards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            badgeId: selectedBadge.id,
            studentId,
            note: awardNote || null,
          }),
        })
      )
      
      await Promise.all(promises)
      alert(`Значок выдан ${selectedStudents.length} ученикам!`)
      setShowAwardModal(false)
      
      // Обновляем список значков
      const res = await fetch('/api/admin/badges')
      const data = await res.json()
      setBadges(data.badges ?? [])
    } catch (error) {
      console.error('Error awarding badges:', error)
      alert('Ошибка при выдаче значков')
    } finally {
      setAwarding(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Выдавайте значки ученикам по классам. Подробное управление в разделе{' '}
          <a href="/admin/achievements" className="font-semibold text-[#334155] hover:underline">
            Достижения
          </a>
        </p>
      </div>

      {/* Краткая статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Всего значков" value={badges.length} color="#334155" bg="#F1F5F9" icon={Trophy} />
        <StatCard label="Активных" value={badges.filter(b => b.isActive).length} color="#16a34a" bg="#F0FDF4" icon={CheckCircle} />
        <StatCard label="Выдано" value={badges.reduce((sum, b) => sum + b.awardedCount, 0)} color="#3b82f6" bg="#EFF6FF" icon={Award} />
      </div>

      {/* Список значков */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Загрузка...</span>
          </div>
        )}

        {!loading && badges.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Trophy className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Значков пока нет</div>
          </div>
        )}

        {!loading && badges.map(badge => (
          <div key={badge.id} className="flex items-center gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF]">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `${badge.color}18` }}>
              <BadgeIcon icon={badge.icon} className="w-6 h-6" style={{ color: badge.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-black text-[#17172F] truncate">{badge.name.ru}</div>
              <div className="text-xs text-slate-400 truncate">{badge.description?.ru || '—'}</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-slate-400">Выдано</div>
                <div className="text-sm font-bold text-[#17172F]">{badge.awardedCount}</div>
              </div>
              <button
                onClick={() => openAwardModal(badge)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-[#334155] text-white hover:bg-[#1e293b] transition-colors"
              >
                <Plus className="w-4 h-4" />
                Выдать по классу
              </button>
              {badge.isActive ? (
                <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-bold" style={{ background: '#F0FDF4', color: '#16a34a' }}>
                  Активен
                </span>
              ) : (
                <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-bold" style={{ background: '#F1F5F9', color: '#64748b' }}>
                  Неактивен
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Модальное окно для выдачи значков */}
      {showAwardModal && selectedBadge && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${selectedBadge.color}18` }}>
                  <BadgeIcon icon={selectedBadge.icon} className="w-5 h-5" style={{ color: selectedBadge.color }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#17172F]">Выдать значок: {selectedBadge.name.ru}</h2>
                  <p className="text-sm text-slate-500">Выберите класс и учеников</p>
                </div>
              </div>
              <button onClick={() => setShowAwardModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Выбор класса */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Выберите класс</label>
              <div className="relative">
                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value)
                    setSelectedStudents([])
                    loadClassStudents(e.target.value)
                  }}
                  className={`${inputCls} appearance-none pr-8`}
                >
                  <option value="">-- Выберите класс --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Список учеников */}
            {selectedClass && students.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Выберите учеников ({selectedStudents.length} из {students.length})
                  </label>
                  <button
                    onClick={toggleAllStudents}
                    className="text-xs font-semibold text-[#334155] hover:underline"
                  >
                    {selectedStudents.length === students.length ? 'Снять все' : 'Выбрать всех'}
                  </button>
                </div>
                <div className="border border-[#EEF0F8] rounded-xl max-h-64 overflow-y-auto">
                  {students.map(student => (
                    <label
                      key={student.id}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-[#F7F8FC] cursor-pointer border-b border-[#F7F8FC] last:border-0"
                    >
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student.id)}
                        onChange={() => toggleStudent(student.id)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm font-medium text-slate-700">{student.name}</span>
                      {student.studentCode && (
                        <span className="text-xs text-slate-400">· {student.studentCode}</span>
                      )}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {selectedClass && students.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">В этом классе пока нет учеников</p>
              </div>
            )}

            {/* Комментарий */}
            {selectedStudents.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Комментарий (необязательно)</label>
                <textarea
                  value={awardNote}
                  onChange={e => setAwardNote(e.target.value)}
                  placeholder="Например: За отличную учебу в этой четверти"
                  rows={3}
                  maxLength={500}
                  className={inputCls}
                />
              </div>
            )}

            {/* Кнопки */}
            <div className="flex gap-3">
              <button
                onClick={awardBadges}
                disabled={awarding || selectedStudents.length === 0}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {awarding && <Loader2 className="w-4 h-4 animate-spin" />}
                {awarding ? 'Выдача...' : `Выдать ${selectedStudents.length} ученикам`}
              </button>
              <button
                onClick={() => setShowAwardModal(false)}
                className="px-6 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: РЕГЛАМЕНТЫ
// ============================================================================

function RegulationsTab() {
  const [rules, setRules] = useState<RegulationRule[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '', 
    description: '', 
    category: 'general', 
    severity: 'info' as 'info' | 'warning' | 'critical', 
    isActive: true,
    classId: '', // Добавили поле для класса
  })
  const [saving, setSaving] = useState(false)
  const [filterCategory, setFilterCategory] = useState('')
  const [classes, setClasses] = useState<Array<{ id: string; name: string }>>([])

  const fetchRules = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterCategory) params.set('category', filterCategory)
      const res = await fetch(`/api/admin/regulations?${params}`)
      const data = await res.json()
      if (data.success) setRules(data.rules ?? [])
    } finally {
      setLoading(false)
    }
  }, [filterCategory])

  useEffect(() => {
    fetchRules()
    // Загружаем список классов
    fetch('/api/admin/classes')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setClasses(data.classes || [])
        }
      })
      .catch(err => console.error('Failed to load classes:', err))
  }, [fetchRules])

  function openNew() {
    setEditingId(null)
    setForm({ title: '', description: '', category: 'general', severity: 'info', isActive: true, classId: '' })
    setShowForm(true)
  }

  function openEdit(rule: RegulationRule) {
    setEditingId(rule.id)
    setForm({
      title: rule.title,
      description: rule.description,
      category: rule.category,
      severity: rule.severity,
      isActive: rule.isActive,
      classId: rule.classId || '',
    })
    setShowForm(true)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, ...(editingId ? { id: editingId } : {}) }
      const res = await fetch('/api/admin/regulations', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then(r => r.json())
      if (!res.success) {
        alert(res.message ?? 'Ошибка')
        return
      }
      setShowForm(false)
      fetchRules()
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Удалить регламент?')) return
    await fetch(`/api/admin/regulations?id=${id}`, { method: 'DELETE' })
    fetchRules()
  }

  const severityConfig = {
    info: { label: 'Информация', color: '#3b82f6', bg: '#EFF6FF', icon: FileText },
    warning: { label: 'Предупреждение', color: '#f59e0b', bg: '#FFFBEB', icon: AlertTriangle },
    critical: { label: 'Критично', color: '#ef4444', bg: '#FEF2F2', icon: AlertTriangle },
  }

  return (
    <div className="space-y-4">
      {/* Фильтры и кнопка */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative">
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-white border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[200px]"
          >
            <option value="">Все категории</option>
            {REGULATION_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b]"
        >
          <Plus className="w-4 h-4" /> Добавить регламент
        </button>
      </div>

      {/* Форма */}
      {showForm && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold text-[#17172F]">{editingId ? 'Редактировать' : 'Новый регламент'}</div>
            <button type="button" onClick={() => setShowForm(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
          <input required placeholder="Название регламента *" maxLength={200} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} />
          <textarea required placeholder="Описание правила *" maxLength={2000} rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={inputCls} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <select required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={`${inputCls} appearance-none pr-8`}>
                {REGULATION_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select required value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value as any }))} className={`${inputCls} appearance-none pr-8`}>
                <option value="info">Информация</option>
                <option value="warning">Предупреждение</option>
                <option value="critical">Критично</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select value={form.classId} onChange={e => setForm(f => ({ ...f, classId: e.target.value }))} className={`${inputCls} appearance-none pr-8`}>
                <option value="">Все классы</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
            Активен
          </label>
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить
          </button>
        </form>
      )}

      {/* Список */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Загрузка...</span>
          </div>
        )}

        {!loading && rules.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <BookCheck className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Регламентов пока нет</div>
          </div>
        )}

        {!loading && rules.map(rule => {
          const cat = REGULATION_CATEGORIES.find(c => c.value === rule.category) ?? REGULATION_CATEGORIES[4]
          const sev = severityConfig[rule.severity]
          const SevIcon = sev.icon

          return (
            <div key={rule.id} className="flex items-start gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF]">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: sev.bg }}>
                <SevIcon className="w-5 h-5" style={{ color: sev.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-black text-[#17172F]">{rule.title}</span>
                  <span className="inline-flex px-2 py-0.5 rounded-lg text-xs font-bold" style={{ background: sev.bg, color: sev.color }}>
                    {sev.label}
                  </span>
                  <span className="text-xs text-slate-400">{cat.icon} {cat.label}</span>
                  {rule.className && (
                    <span className="inline-flex px-2 py-0.5 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {rule.className}
                    </span>
                  )}
                </div>
                <div className="text-sm text-slate-600 line-clamp-2">{rule.description}</div>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                  <span>{new Date(rule.createdAt).toLocaleDateString('ru-RU')}</span>
                  {!rule.isActive && <span className="text-red-500">🔴 Неактивен</span>}
                </div>
              </div>
              <button onClick={() => openEdit(rule)} title="Изменить" className="p-1.5 rounded-lg text-slate-300 hover:text-[#334155] hover:bg-[#F1F5F9]">
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={() => remove(rule.id)} title="Удалить" className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================================
// КОМПОНЕНТ: КАРТОЧКА СТАТИСТИКИ
// ============================================================================

function StatCard({ label, value, color, bg, icon: Icon }: {
  label: string
  value: string | number
  color: string
  bg: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
        <Icon className="w-4 h-4" style={{ color }} strokeWidth={2} />
      </div>
      <div className="text-2xl font-black text-[#17172F]">{value}</div>
      <div className="text-xs text-slate-400 mt-0.5">{label}</div>
    </div>
  )
}
