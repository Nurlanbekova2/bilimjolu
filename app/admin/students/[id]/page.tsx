'use client'

import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  User, Mail, Phone, MapPin, Calendar, Hash, GraduationCap,
  Award, TrendingUp, FileText, Star, Clock, Edit, Save, X,
  Plus, Trash2, Loader2, ArrowLeft, AlertCircle, CheckCircle,
  Trophy, Target, Zap, BookOpen, MessageSquare
} from 'lucide-react'

// ============================================================================
// ТИПЫ
// ============================================================================

interface StudentDetails {
  id: string
  firstName: string
  lastName: string
  studentCode: string
  dateOfBirth: string | null
  gender: string | null
  email: string | null
  phone: string | null
  address: string | null
  class: { id: string; name: string } | null
  badges: Array<{
    id: string
    name: string
    icon: string
    color: string
    awardedAt: string
    note: string | null
  }>
  grades: Array<{
    id: string
    subject: string
    value: string
    numericValue: number | null
    term: string
    gradedAt: string
    comment: string | null
  }>
  behaviorNotes: Array<{
    id: string
    category: string
    title: string
    description: string | null
    createdAt: string
  }>
  xp: number
  level: number
}

interface Badge {
  id: string
  name: string
  icon: string
  color: string
}

// ============================================================================
// КОНСТАНТЫ
// ============================================================================

const inputCls = 'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

// ============================================================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================================================

export default function StudentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const studentId = params.id as string

  const [student, setStudent] = useState<StudentDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'info' | 'grades' | 'badges' | 'behavior' | 'xp'>('info')

  // Модальные окна
  const [showAddGrade, setShowAddGrade] = useState(false)
  const [showAddBadge, setShowAddBadge] = useState(false)
  const [showAddBehavior, setShowAddBehavior] = useState(false)
  const [showEditXP, setShowEditXP] = useState(false)

  useEffect(() => {
    fetchStudent()
  }, [studentId])

  async function fetchStudent() {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/students/${studentId}`)
      const data = await res.json()
      if (data.success) {
        setStudent(data.student)
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <AlertCircle className="w-16 h-16 text-red-500" />
        <h1 className="text-xl font-black text-[#17172F]">Ученик не найден</h1>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 rounded-xl bg-[#334155] text-white font-bold"
        >
          Назад
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Шапка с кнопкой назад */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-xl bg-white border border-[#EEF0F8] flex items-center justify-center hover:bg-[#F7F8FC] transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-xl font-black text-[#17172F]">
            {student.lastName} {student.firstName}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {student.studentCode} • {student.class?.name || 'Не назначен'}
          </p>
        </div>
      </div>

      {/* Карточка с основной информацией */}
      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 sm:p-6 text-white shadow-lg">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:gap-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-black">
            {student.firstName[0]}{student.lastName[0]}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-black mb-2">
              {student.lastName} {student.firstName}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <div className="text-white/60 text-xs font-semibold mb-1">Код ученика</div>
                <div className="font-bold">{student.studentCode}</div>
              </div>
              <div>
                <div className="text-white/60 text-xs font-semibold mb-1">Класс</div>
                <div className="font-bold">{student.class?.name || '—'}</div>
              </div>
              <div>
                <div className="text-white/60 text-xs font-semibold mb-1">XP</div>
                <div className="font-bold flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  {student.xp || 0}
                </div>
              </div>
              <div>
                <div className="text-white/60 text-xs font-semibold mb-1">Уровень</div>
                <div className="font-bold flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  {student.level || 1}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Вкладки */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-1.5 flex max-w-full sm:inline-flex gap-1 overflow-x-auto">
        {[
          { id: 'info', label: 'Информация', icon: User },
          { id: 'grades', label: 'Оценки', icon: BookOpen },
          { id: 'badges', label: 'Значки', icon: Award },
          { id: 'behavior', label: 'Поведение', icon: FileText },
          { id: 'xp', label: 'XP', icon: Zap },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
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
      {activeTab === 'info' && <InfoTab student={student} onUpdate={fetchStudent} />}
      {activeTab === 'grades' && <GradesTab student={student} onUpdate={fetchStudent} />}
      {activeTab === 'badges' && <BadgesTab student={student} onUpdate={fetchStudent} />}
      {activeTab === 'behavior' && <BehaviorTab student={student} onUpdate={fetchStudent} />}
      {activeTab === 'xp' && <XPTab student={student} onUpdate={fetchStudent} />}
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: ИНФОРМАЦИЯ
// ============================================================================

function InfoTab({ student, onUpdate }: { student: StudentDetails; onUpdate: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm space-y-4">
      <h3 className="text-base font-black text-[#17172F] mb-4">Личная информация</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoField icon={User} label="Имя" value={`${student.firstName} ${student.lastName}`} />
        <InfoField icon={Hash} label="Код ученика" value={student.studentCode} />
        <InfoField icon={GraduationCap} label="Класс" value={student.class?.name || '—'} />
        <InfoField icon={Calendar} label="Дата рождения" value={student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString('ru-RU') : '—'} />
        <InfoField icon={Mail} label="Email" value={student.email || '—'} />
        <InfoField icon={Phone} label="Телефон" value={student.phone || '—'} />
        <InfoField icon={MapPin} label="Адрес" value={student.address || '—'} />
      </div>
    </div>
  )
}

function InfoField({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F7F8FC]">
      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-[#334155]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-slate-400 font-semibold uppercase tracking-wide">{label}</div>
        <div className="text-sm font-bold text-[#17172F] truncate">{value}</div>
      </div>
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: ОЦЕНКИ
// ============================================================================

function GradesTab({ student, onUpdate }: { student: StudentDetails; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false)
  const [subject, setSubject] = useState('')
  const [grade, setGrade] = useState('')
  const [comment, setComment] = useState('')
  const [adding, setAdding] = useState(false)

  async function handleAdd() {
    if (!subject || !grade) {
      alert('Заполните обязательные поля')
      return
    }

    setAdding(true)
    try {
      const res = await fetch(`/api/admin/students/${student.id}/grades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, grade, comment }),
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ Оценка добавлена!')
        setSubject('')
        setGrade('')
        setComment('')
        setShowAdd(false)
        onUpdate()
      } else {
        alert('❌ Ошибка: ' + data.message)
      }
    } finally {
      setAdding(false)
    }
  }

  const averageGrade = student.grades.length > 0
    ? (student.grades.reduce((sum, g) => sum + (g.numericValue || 0), 0) / student.grades.filter(g => g.numericValue).length).toFixed(2)
    : '—'

  return (
    <div className="space-y-4">
      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Средний балл</div>
              <div className="text-xl font-black text-[#17172F]">{averageGrade}</div>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Всего оценок</div>
              <div className="text-xl font-black text-[#17172F]">{student.grades.length}</div>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Отличных оценок</div>
              <div className="text-xl font-black text-[#17172F]">
                {student.grades.filter(g => g.numericValue && g.numericValue >= 4.5).length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Кнопка добавления */}
      <button
        onClick={() => setShowAdd(!showAdd)}
        className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold py-3 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all flex items-center justify-center gap-2"
      >
        <Plus className="w-5 h-5" />
        Добавить оценку
      </button>

      {/* Форма добавления */}
      {showAdd && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm space-y-4">
          <h4 className="font-black text-[#17172F]">Новая оценка</h4>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Предмет</label>
            <input
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Например: Математика"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Оценка</label>
            <input
              value={grade}
              onChange={e => setGrade(e.target.value)}
              placeholder="Например: 5 или A"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Комментарий (необязательно)</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={3}
              placeholder="Комментарий к оценке..."
              className={inputCls}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAdd}
              disabled={adding}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {adding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Добавление...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Сохранить
                </>
              )}
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="px-6 py-3 rounded-xl border border-[#EEF0F8] text-slate-600 font-bold hover:bg-[#F7F8FC] transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Список оценок */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {student.grades.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <BookOpen className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Оценок пока нет</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F7F8FC] border-b border-[#EEF0F8]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Предмет</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Оценка</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Четверть</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Дата</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Комментарий</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F8]">
                {student.grades.map(grade => (
                  <tr key={grade.id} className="hover:bg-[#F7F8FC] transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-[#17172F]">{grade.subject}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                        grade.numericValue && grade.numericValue >= 4.5
                          ? 'bg-green-100 text-green-700'
                          : grade.numericValue && grade.numericValue >= 3.5
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {grade.value}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{grade.term}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{new Date(grade.gradedAt).toLocaleDateString('ru-RU')}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{grade.comment || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: ЗНАЧКИ
// ============================================================================

function BadgesTab({ student, onUpdate }: { student: StudentDetails; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false)
  const [badges, setBadges] = useState<Badge[]>([])
  const [selectedBadge, setSelectedBadge] = useState('')
  const [note, setNote] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetch('/api/admin/badges').then(r => r.json()).then(d => setBadges(d.badges ?? []))
  }, [])

  async function handleAdd() {
    if (!selectedBadge) {
      alert('Выберите значок')
      return
    }

    setAdding(true)
    try {
      const res = await fetch(`/api/admin/students/${student.id}/badges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ badgeId: selectedBadge, note }),
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ Значок выдан!')
        setSelectedBadge('')
        setNote('')
        setShowAdd(false)
        onUpdate()
      } else {
        alert('❌ Ошибка: ' + data.message)
      }
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Статистика */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border border-purple-100 p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-500 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Всего значков</div>
            <div className="text-3xl font-black text-[#17172F]">{student.badges.length}</div>
          </div>
        </div>
      </div>

      {/* Кнопка добавления */}
      <button
        onClick={() => setShowAdd(!showAdd)}
        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all flex items-center justify-center gap-2"
      >
        <Plus className="w-5 h-5" />
        Выдать значок
      </button>

      {/* Форма добавления */}
      {showAdd && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm space-y-4">
          <h4 className="font-black text-[#17172F]">Выдать значок</h4>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Значок</label>
            <select
              value={selectedBadge}
              onChange={e => setSelectedBadge(e.target.value)}
              className={inputCls}
            >
              <option value="">Выберите значок</option>
              {badges.map(badge => (
                <option key={badge.id} value={badge.id}>{badge.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Примечание (необязательно)</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              placeholder="За что выдан значок?"
              className={inputCls}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAdd}
              disabled={adding}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {adding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Выдача...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Выдать
                </>
              )}
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="px-6 py-3 rounded-xl border border-[#EEF0F8] text-slate-600 font-bold hover:bg-[#F7F8FC] transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Список значков */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {student.badges.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-400">
            <Award className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Значков пока нет</div>
          </div>
        ) : (
          student.badges.map(badge => (
            <div
              key={badge.id}
              className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: `${badge.color}20` }}
                >
                  {badge.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-[#17172F] truncate">{badge.name}</div>
                  <div className="text-xs text-slate-400 mt-1">
                    {new Date(badge.awardedAt).toLocaleDateString('ru-RU')}
                  </div>
                  {badge.note && (
                    <div className="text-xs text-slate-600 mt-2 line-clamp-2">{badge.note}</div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: ПОВЕДЕНИЕ
// ============================================================================

function BehaviorTab({ student, onUpdate }: { student: StudentDetails; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false)
  const [category, setCategory] = useState('positive')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [adding, setAdding] = useState(false)

  async function handleAdd() {
    if (!title) {
      alert('Укажите заголовок')
      return
    }

    setAdding(true)
    try {
      const res = await fetch(`/api/admin/students/${student.id}/behavior`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, title, description }),
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ Заметка добавлена!')
        setTitle('')
        setDescription('')
        setShowAdd(false)
        onUpdate()
      } else {
        alert('❌ Ошибка: ' + data.message)
      }
    } finally {
      setAdding(false)
    }
  }

  const positiveCount = student.behaviorNotes.filter(n => n.category === 'positive').length
  const negativeCount = student.behaviorNotes.filter(n => n.category === 'negative').length

  return (
    <div className="space-y-4">
      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Положительных</div>
              <div className="text-xl font-black text-[#17172F]">{positiveCount}</div>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl border border-red-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Нарушений</div>
              <div className="text-xl font-black text-[#17172F]">{negativeCount}</div>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Всего заметок</div>
              <div className="text-xl font-black text-[#17172F]">{student.behaviorNotes.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Кнопка добавления */}
      <button
        onClick={() => setShowAdd(!showAdd)}
        className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold py-3 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all flex items-center justify-center gap-2"
      >
        <Plus className="w-5 h-5" />
        Добавить заметку
      </button>

      {/* Форма добавления */}
      {showAdd && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm space-y-4">
          <h4 className="font-black text-[#17172F]">Новая заметка о поведении</h4>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Категория</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className={inputCls}
            >
              <option value="positive">Положительное</option>
              <option value="negative">Нарушение</option>
              <option value="neutral">Замечание</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Заголовок</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Например: Помог однокласснику"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Описание</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Подробности..."
              className={inputCls}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAdd}
              disabled={adding}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {adding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Добавление...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Сохранить
                </>
              )}
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="px-6 py-3 rounded-xl border border-[#EEF0F8] text-slate-600 font-bold hover:bg-[#F7F8FC] transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Список заметок */}
      <div className="space-y-3">
        {student.behaviorNotes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <div className="text-sm font-semibold">Заметок пока нет</div>
          </div>
        ) : (
          student.behaviorNotes.map(note => {
            const categoryStyles = {
              positive: { bg: '#F0FDF4', border: '#16a34a', text: '#15803d' },
              negative: { bg: '#FEF2F2', border: '#ef4444', text: '#dc2626' },
              neutral: { bg: '#FFFBEB', border: '#f59e0b', text: '#d97706' },
            }[note.category] || { bg: '#F7F8FC', border: '#64748b', text: '#475569' }

            return (
              <div
                key={note.id}
                className="bg-white rounded-2xl border p-4 shadow-sm"
                style={{ borderColor: categoryStyles.border + '40' }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: categoryStyles.bg }}
                  >
                    <FileText className="w-5 h-5" style={{ color: categoryStyles.text }} />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-[#17172F]">{note.title}</div>
                    {note.description && (
                      <div className="text-sm text-slate-600 mt-1">{note.description}</div>
                    )}
                    <div className="text-xs text-slate-400 mt-2">
                      {new Date(note.createdAt).toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: XP
// ============================================================================

function XPTab({ student, onUpdate }: { student: StudentDetails; onUpdate: () => void }) {
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [updating, setUpdating] = useState(false)

  async function handleUpdate() {
    if (!amount) {
      alert('Укажите количество XP')
      return
    }

    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/students/${student.id}/xp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseInt(amount),
          reason: reason || 'Изменено администратором',
        }),
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ XP обновлено!')
        setAmount('')
        setReason('')
        onUpdate()
      } else {
        alert('❌ Ошибка: ' + data.message)
      }
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Текущий XP */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100 p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Текущий XP</div>
            <div className="text-3xl font-black text-[#17172F]">{student.xp || 0}</div>
            <div className="text-xs text-slate-500 mt-1">Уровень {student.level || 1}</div>
          </div>
        </div>
      </div>

      {/* Форма изменения */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm space-y-4">
        <h4 className="font-black text-[#17172F]">Изменить XP</h4>
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Количество XP</label>
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="Например: 100 (или -50 для снятия)"
            className={inputCls}
          />
          <p className="text-xs text-slate-400 mt-1">Положительное число — добавить, отрицательное — снять</p>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Причина</label>
          <input
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="За что выданы/сняты баллы?"
            className={inputCls}
          />
        </div>
        <button
          onClick={handleUpdate}
          disabled={updating}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold py-3 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {updating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Обновление...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Изменить XP
            </>
          )}
        </button>
      </div>
    </div>
  )
}
