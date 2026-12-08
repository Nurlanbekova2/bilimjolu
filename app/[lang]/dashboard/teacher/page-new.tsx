'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  GraduationCap, LayoutDashboard, BookOpen, Users, CalendarDays,
  ClipboardList, BarChart3, FileText, BookCopy, Megaphone,
  Settings, LogOut, Menu, X, ChevronRight, Bell, RefreshCw,
  Loader2, Upload, Download, Edit, Trash2, Plus, Search,
  CheckCircle, XCircle, Clock, Calendar, Award, TrendingUp,
  Eye, MessageSquare, Star, Hash, Filter
} from 'lucide-react'

// ─── Types ─────────────────────────────────────────────────────────────────────
type TabId = 'dashboard' | 'materials' | 'grades' | 'assignments' | 'reports'

interface Material {
  id: string
  title: string
  description: string
  fileUrl: string
  type: 'pdf' | 'doc' | 'ppt' | 'video' | 'link'
  uploadedAt: string
  subject: string
  class: string
  downloads: number
}

interface Grade {
  id: string
  studentName: string
  subject: string
  value: number
  maxValue: number
  date: string
  type: 'exam' | 'homework' | 'classwork' | 'test'
  comment?: string
}

interface Assignment {
  id: string
  title: string
  description: string
  subject: string
  class: string
  dueDate: string
  submitted: number
  total: number
  status: 'active' | 'completed' | 'overdue'
}

interface Report {
  id: string
  title: string
  type: 'attendance' | 'performance' | 'behavior' | 'summary'
  period: string
  generatedAt: string
  fileUrl?: string
}

// ─── Материалы View ─────────────────────────────────────────────────────────────
function MaterialsView() {
  const [materials, setMaterials] = useState<Material[]>([
    {
      id: '1',
      title: 'Введение в алгебру',
      description: 'Основные понятия и определения',
      fileUrl: '/materials/algebra-intro.pdf',
      type: 'pdf',
      uploadedAt: '2024-01-15',
      subject: 'Математика',
      class: '8А',
      downloads: 25
    },
    {
      id: '2',
      title: 'Видеоурок: Квадратные уравнения',
      description: 'Разбор примеров решения',
      fileUrl: 'https://youtube.com/watch?v=example',
      type: 'video',
      uploadedAt: '2024-01-20',
      subject: 'Математика',
      class: '8А',
      downloads: 42
    }
  ])
  
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')

  const fileTypeIcons = {
    pdf: '📄',
    doc: '📝',
    ppt: '📊',
    video: '🎥',
    link: '🔗'
  }

  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         m.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || m.type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
            <BookCopy className="w-6 h-6 text-white" strokeWidth={2.5}/>
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#17172F]">Материалы</h1>
            <p className="text-sm text-slate-500 mt-0.5">Учебные материалы и ресурсы</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#334155] to-[#5B8DEF] text-white font-bold hover:shadow-lg transition-all">
          <Plus className="w-5 h-5"/>
          Добавить материал
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"/>
            <input
              type="text"
              placeholder="Поиск материалов..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-[#EEF0F8] focus:border-[#334155] focus:outline-none text-sm font-semibold"
            />
          </div>
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-3 rounded-xl border-2 border-[#EEF0F8] font-semibold text-sm focus:border-[#334155] focus:outline-none"
        >
          <option value="all">Все типы</option>
          <option value="pdf">PDF</option>
          <option value="doc">Документы</option>
          <option value="ppt">Презентации</option>
          <option value="video">Видео</option>
          <option value="link">Ссылки</option>
        </select>
      </div>

      {/* Materials Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMaterials.map(material => (
          <div key={material.id} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 hover:shadow-xl transition-all group">
            <div className="flex items-start justify-between mb-3">
              <div className="text-3xl">{fileTypeIcons[material.type]}</div>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
                  <Edit className="w-4 h-4"/>
                </button>
                <button className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-all">
                  <Trash2 className="w-4 h-4"/>
                </button>
              </div>
            </div>
            
            <h3 className="text-base font-black text-[#17172F] mb-2 line-clamp-2 group-hover:text-[#334155] transition-colors">
              {material.title}
            </h3>
            
            <p className="text-sm text-slate-500 mb-3 line-clamp-2">
              {material.description}
            </p>
            
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="px-2 py-1 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold">
                {material.subject}
              </span>
              <span className="px-2 py-1 rounded-lg bg-green-50 text-green-600 text-xs font-bold">
                {material.class}
              </span>
            </div>
            
            <div className="flex items-center justify-between pt-3 border-t border-[#EEF0F8]">
              <span className="flex items-center gap-1 text-xs text-slate-400 font-semibold">
                <Download className="w-3.5 h-3.5"/>
                {material.downloads}
              </span>
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#334155] text-white text-xs font-bold hover:bg-[#475569] transition-all">
                <Eye className="w-3.5 h-3.5"/>
                Открыть
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredMaterials.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-20 text-center">
          <BookCopy className="w-12 h-12 text-slate-200 mx-auto mb-3"/>
          <p className="text-sm font-semibold text-slate-400">Материалы не найдены</p>
        </div>
      )}
    </div>
  )
}

// ─── Оценки View ────────────────────────────────────────────────────────────────
function GradesView() {
  const [grades, setGrades] = useState<Grade[]>([
    {
      id: '1',
      studentName: 'Айжан Токтогулова',
      subject: 'Математика',
      value: 85,
      maxValue: 100,
      date: '2024-01-25',
      type: 'exam',
      comment: 'Отличная работа!'
    },
    {
      id: '2',
      studentName: 'Бекзат Алимов',
      subject: 'Математика',
      value: 72,
      maxValue: 100,
      date: '2024-01-25',
      type: 'exam'
    }
  ])

  const typeLabels = {
    exam: '📝 Экзамен',
    homework: '📚 Д/З',
    classwork: '✍️ Класс',
    test: '📋 Тест'
  }

  const getGradeColor = (value: number, max: number) => {
    const percent = (value / max) * 100
    if (percent >= 90) return 'text-green-600 bg-green-50'
    if (percent >= 75) return 'text-blue-600 bg-blue-50'
    if (percent >= 60) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f59e0b] to-[#f97316] flex items-center justify-center shadow-lg">
            <BarChart3 className="w-6 h-6 text-white" strokeWidth={2.5}/>
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#17172F]">Оценки</h1>
            <p className="text-sm text-slate-500 mt-0.5">Управление оценками учеников</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#f59e0b] to-[#f97316] text-white font-bold hover:shadow-lg transition-all">
          <Plus className="w-5 h-5"/>
          Выставить оценку
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Всего оценок', value: grades.length, color: '#334155' },
          { label: 'Средний балл', value: '78.5', color: '#06b6d4' },
          { label: 'Отличников', value: Math.floor(grades.length * 0.3), color: '#10b981' },
          { label: 'Требуют внимания', value: Math.floor(grades.length * 0.1), color: '#ef4444' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-4 shadow-lg">
            <div className="text-3xl font-black text-[#17172F] mb-1">{stat.value}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg border-2 border-[#EEF0F8]">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border-b-2 border-[#EEF0F8]">
          {['Ученик', 'Предмет', 'Тип', 'Оценка', ''].map(h => (
            <div key={h} className="text-[10px] font-black text-slate-500 uppercase tracking-wider">{h}</div>
          ))}
        </div>
        <div className="divide-y divide-[#EEF0F8]">
          {grades.map(grade => (
            <div key={grade.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-4 hover:bg-gradient-to-r hover:from-[#F7F8FC] hover:to-transparent transition-all group">
              <div>
                <div className="text-sm font-black text-[#17172F]">{grade.studentName}</div>
                <div className="text-xs text-slate-400 mt-0.5">{new Date(grade.date).toLocaleDateString('ru-RU')}</div>
              </div>
              <div className="flex items-center text-sm font-semibold text-slate-600">
                {grade.subject}
              </div>
              <div className="flex items-center">
                <span className="text-xs font-semibold">{typeLabels[grade.type]}</span>
              </div>
              <div className="flex items-center">
                <span className={`px-3 py-1.5 rounded-lg text-sm font-black ${getGradeColor(grade.value, grade.maxValue)}`}>
                  {grade.value}/{grade.maxValue}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
                  <Edit className="w-4 h-4"/>
                </button>
                <button className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-all">
                  <Trash2 className="w-4 h-4"/>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Домашние задания View ──────────────────────────────────────────────────────
function AssignmentsView() {
  const [assignments, setAssignments] = useState<Assignment[]>([
    {
      id: '1',
      title: 'Решить задачи 1-10',
      description: 'Учебник стр. 45-47',
      subject: 'Математика',
      class: '8А',
      dueDate: '2024-02-01',
      submitted: 18,
      total: 25,
      status: 'active'
    },
    {
      id: '2',
      title: 'Эссе на тему "Экология"',
      description: 'Минимум 500 слов',
      subject: 'Русский язык',
      class: '8А',
      dueDate: '2024-01-28',
      submitted: 22,
      total: 25,
      status: 'active'
    }
  ])

  const statusConfig = {
    active: { label: 'Активно', color: 'bg-blue-50 text-blue-600', icon: Clock },
    completed: { label: 'Завершено', color: 'bg-green-50 text-green-600', icon: CheckCircle },
    overdue: { label: 'Просрочено', color: 'bg-red-50 text-red-600', icon: XCircle }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#06b6d4] to-[#0891b2] flex items-center justify-center shadow-lg">
            <FileText className="w-6 h-6 text-white" strokeWidth={2.5}/>
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#17172F]">Домашние задания</h1>
            <p className="text-sm text-slate-500 mt-0.5">Управление заданиями для учеников</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#06b6d4] to-[#0891b2] text-white font-bold hover:shadow-lg transition-all">
          <Plus className="w-5 h-5"/>
          Создать задание
        </button>
      </div>

      {/* Assignments List */}
      <div className="space-y-4">
        {assignments.map(assignment => {
          const config = statusConfig[assignment.status]
          const StatusIcon = config.icon
          const submittedPercent = Math.round((assignment.submitted / assignment.total) * 100)
          
          return (
            <div key={assignment.id} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-6 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-black text-[#17172F]">{assignment.title}</h3>
                    <span className={`px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${config.color}`}>
                      <StatusIcon className="w-3.5 h-3.5"/>
                      {config.label}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{assignment.description}</p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
                    <Edit className="w-4 h-4"/>
                  </button>
                  <button className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-all">
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 flex-wrap mb-4">
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold">
                  {assignment.subject}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-green-50 text-green-600 text-xs font-bold">
                  {assignment.class}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-500 font-semibold">
                  <Calendar className="w-3.5 h-3.5"/>
                  Срок: {new Date(assignment.dueDate).toLocaleDateString('ru-RU')}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-600">Сдано работ:</span>
                  <span className="font-black text-[#17172F]">
                    {assignment.submitted} / {assignment.total} ({submittedPercent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#06b6d4] to-[#0891b2] transition-all"
                    style={{ width: `${submittedPercent}%` }}
                  />
                </div>
              </div>

              <button className="mt-4 w-full px-4 py-2.5 rounded-xl border-2 border-[#EEF0F8] font-bold text-sm text-slate-600 hover:border-[#334155] hover:text-[#334155] transition-all flex items-center justify-center gap-2">
                <Eye className="w-4 h-4"/>
                Просмотреть работы
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Отчеты View ────────────────────────────────────────────────────────────────
function ReportsView() {
  const [reports, setReports] = useState<Report[]>([
    {
      id: '1',
      title: 'Отчет по посещаемости 8А',
      type: 'attendance',
      period: 'Январь 2024',
      generatedAt: '2024-01-30'
    },
    {
      id: '2',
      title: 'Успеваемость 8А класса',
      type: 'performance',
      period: '1 полугодие 2023/24',
      generatedAt: '2024-01-15'
    }
  ])

  const reportTypes = {
    attendance: { label: 'Посещаемость', icon: '📊', color: 'bg-blue-50 text-blue-600' },
    performance: { label: 'Успеваемость', icon: '📈', color: 'bg-green-50 text-green-600' },
    behavior: { label: 'Поведение', icon: '⭐', color: 'bg-yellow-50 text-yellow-600' },
    summary: { label: 'Общий', icon: '📄', color: 'bg-purple-50 text-purple-600' }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#10b981] to-[#22c55e] flex items-center justify-center shadow-lg">
            <TrendingUp className="w-6 h-6 text-white" strokeWidth={2.5}/>
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#17172F]">Отчеты</h1>
            <p className="text-sm text-slate-500 mt-0.5">Аналитика и отчеты</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#10b981] to-[#22c55e] text-white font-bold hover:shadow-lg transition-all">
          <Plus className="w-5 h-5"/>
          Создать отчет
        </button>
      </div>

      {/* Quick Report Templates */}
      <div>
        <h2 className="text-lg font-black text-[#17172F] mb-3">Быстрые шаблоны</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(reportTypes).map(([key, config]) => (
            <button key={key} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 hover:shadow-xl transition-all group text-left">
              <div className="text-3xl mb-3">{config.icon}</div>
              <div className="text-sm font-black text-[#17172F] mb-2 group-hover:text-[#334155] transition-colors">
                {config.label}
              </div>
              <div className="text-xs text-slate-400">Создать отчет</div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Reports */}
      <div>
        <h2 className="text-lg font-black text-[#17172F] mb-3">Последние отчеты</h2>
        <div className="space-y-3">
          {reports.map(report => {
            const config = reportTypes[report.type]
            return (
              <div key={report.id} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 hover:shadow-xl transition-all group">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="text-3xl">{config.icon}</div>
                    <div className="flex-1">
                      <h3 className="text-base font-black text-[#17172F] mb-1 group-hover:text-[#334155] transition-colors">
                        {report.title}
                      </h3>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`px-2 py-1 rounded-lg text-xs font-bold ${config.color}`}>
                          {config.label}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">
                          {report.period}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">
                          Создан: {new Date(report.generatedAt).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
                      <Download className="w-4 h-4"/>
                    </button>
                    <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
                      <Eye className="w-4 h-4"/>
                    </button>
                    <button className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-all">
                      <Trash2 className="w-4 h-4"/>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────────
export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [sideOpen, setSideOpen] = useState(false)

  const tabs = [
    { id: 'dashboard' as TabId, label: 'Дашборд', icon: LayoutDashboard },
    { id: 'materials' as TabId, label: 'Материалы', icon: BookCopy },
    { id: 'grades' as TabId, label: 'Оценки', icon: BarChart3 },
    { id: 'assignments' as TabId, label: 'Задания', icon: FileText },
    { id: 'reports' as TabId, label: 'Отчеты', icon: TrendingUp },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F8FC] to-[#E8EAF6]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#EEF0F8] shadow-sm">
        <div className="max-w-7xl mx-auto px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
                  <GraduationCap className="w-5 h-5 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <div className="text-sm font-black text-[#17172F]">Bilimjolu</div>
                  <div className="text-[10px] text-slate-400 font-bold">Учитель</div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => signOut({ redirect: true, callbackUrl: '/register' })}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all">
              <LogOut className="w-4 h-4"/>
              Выйти
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-[#EEF0F8] sticky top-[73px] z-20">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {tabs.map(tab => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 font-bold text-sm border-b-2 transition-all whitespace-nowrap ${
                    isActive
                      ? 'border-[#334155] text-[#334155]'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4"/>
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-5 py-8">
        {activeTab === 'dashboard' && (
          <div className="text-center py-20">
            <LayoutDashboard className="w-16 h-16 text-slate-300 mx-auto mb-4"/>
            <h2 className="text-2xl font-black text-[#17172F] mb-2">Добро пожаловать!</h2>
            <p className="text-slate-500">Выберите раздел для работы</p>
          </div>
        )}
        {activeTab === 'materials' && <MaterialsView />}
        {activeTab === 'grades' && <GradesView />}
        {activeTab === 'assignments' && <AssignmentsView />}
        {activeTab === 'reports' && <ReportsView />}
      </main>
    </div>
  )
}
