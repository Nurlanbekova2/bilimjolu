'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  GraduationCap, Users, BookOpen, TrendingUp, Trophy, CalendarDays,
  BarChart3, AlertCircle, CheckCircle, Clock, Star, ArrowRight,
  Loader2, Target, BookCheck, FileText,
} from 'lucide-react'

interface DashboardStats {
  totalStudents: number
  totalTeachers: number
  totalClasses: number
  activeStudents: number
  recentBehaviorNotes: number
  pendingAdmissions: number
  upcomingExams: number
  averageAttendance: number
  todayLessons: number
  todayGrades: number
  pendingAssignments: number
  totalBadges: number
  averageGrade: number
}

interface RecentActivity {
  id: string
  type: 'grade' | 'attendance' | 'behavior' | 'achievement' | 'assignment'
  studentName: string
  description: string
  timestamp: string
  status?: 'positive' | 'negative' | 'neutral'
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activities, setActivities] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchDashboardData() {
    setLoading(true)
    try {
      // Получаем статистику
      const statsRes = await fetch('/api/admin/analytics')
      const statsData = await statsRes.json()
      
      if (statsData.success) {
        setStats(statsData.stats)
      }

      // Получаем реальные активности из базы данных
      const activitiesRes = await fetch('/api/admin/activities')
      const activitiesData = await activitiesRes.json()
      
      if (activitiesData.success) {
        setActivities(activitiesData.activities || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#334155]" />
          <p className="text-sm text-slate-500">Загрузка данных...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Приветствие */}
      <div>
        <h1 className="text-2xl font-black text-[#17172F]">
          Добро пожаловать в панель управления! 👋
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Здесь вы можете управлять всеми аспектами школы
        </p>
      </div>

      {/* Основная статистика */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Всего учеников"
          value={stats?.totalStudents || 0}
          icon={Users}
          color="#334155"
          bg="#F1F5F9"
          trend="+12 за месяц"
        />
        <StatCard
          label="Всего учителей"
          value={stats?.totalTeachers || 0}
          icon={GraduationCap}
          color="#3b82f6"
          bg="#EFF6FF"
          trend="Активных: 24"
        />
        <StatCard
          label="Классов"
          value={stats?.totalClasses || 0}
          icon={BookOpen}
          color="#06b6d4"
          bg="#ECFEFF"
          trend="11 классов"
        />
        <StatCard
          label="Посещаемость"
          value={`${stats?.averageAttendance || 0}%`}
          icon={CheckCircle}
          color="#16a34a"
          bg="#F0FDF4"
          trend="↑ 3% к прошлой неделе"
        />
      </div>

      {/* Быстрые действия */}
      <div>
        <h2 className="text-lg font-black text-[#17172F] mb-4">Быстрые действия</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionCard
            title="Управление учениками"
            description="Успеваемость, поведение, достижения"
            icon={Target}
            href="/admin/student-management"
            color="#334155"
            bg="#F1F5F9"
          />
          <QuickActionCard
            title="Оценки"
            description="Выставление и просмотр оценок"
            icon={Star}
            href="/admin/grades"
            color="#f59e0b"
            bg="#FFFBEB"
          />
          <QuickActionCard
            title="Домашние задания"
            description="Создание и проверка заданий"
            icon={FileText}
            href="/admin/assignments"
            color="#3b82f6"
            bg="#EFF6FF"
          />
          <QuickActionCard
            title="Достижения"
            description="Значки и награды учеников"
            icon={Trophy}
            href="/admin/achievements"
            color="#ec4899"
            bg="#FDF2F8"
          />
          <QuickActionCard
            title="Посещаемость"
            description="Контроль присутствия учеников"
            icon={CheckCircle}
            href="/admin/attendance"
            color="#16a34a"
            bg="#F0FDF4"
          />
          <QuickActionCard
            title="Расписание"
            description="Расписание уроков и экзаменов"
            icon={CalendarDays}
            href="/admin/schedule"
            color="#06b6d4"
            bg="#ECFEFF"
          />
          <QuickActionCard
            title="Экзамены"
            description="Управление экзаменами"
            icon={BarChart3}
            href="/admin/exams"
            color="#8b5cf6"
            bg="#F5F3FF"
          />
          <QuickActionCard
            title="Аналитика"
            description="Отчеты и статистика"
            icon={TrendingUp}
            href="/admin/analytics"
            color="#10b981"
            bg="#ECFDF5"
          />
        </div>
      </div>

      {/* Две колонки */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Последние активности */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#17172F]">Последние активности</h2>
              <Link
                href="/admin/audit-log"
                className="text-xs font-semibold text-[#334155] hover:underline flex items-center gap-1"
              >
                Смотреть все <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {activities.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Пока нет активностей</p>
                </div>
              ) : (
                activities.slice(0, 6).map((activity) => {
                  const activityConfig = {
                    grade: { icon: Star, color: '#f59e0b', bg: '#FFFBEB' },
                    attendance: { icon: CheckCircle, color: '#16a34a', bg: '#F0FDF4' },
                    behavior: { icon: FileText, color: '#ef4444', bg: '#FEF2F2' },
                    achievement: { icon: Trophy, color: '#ec4899', bg: '#FDF2F8' },
                    assignment: { icon: BookOpen, color: '#3b82f6', bg: '#EFF6FF' },
                  }[activity.type]

                  const ActivityIcon = activityConfig.icon

                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F7F8FC] transition-colors"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: activityConfig.bg }}
                      >
                        <ActivityIcon className="w-5 h-5" style={{ color: activityConfig.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-[#17172F]">
                          {activity.studentName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {activity.description}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {new Date(activity.timestamp).toLocaleString('ru-RU')}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Уведомления и задачи */}
        <div className="space-y-4">
          {/* Требуют внимания */}
          <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-5">
            <h2 className="text-sm font-black text-[#17172F] mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Требуют внимания
            </h2>
            <div className="space-y-2">
              <NoticeItem
                label="Непроверенных заданий"
                value={stats?.pendingAssignments || 0}
                href="/admin/assignments"
                color="#3b82f6"
              />
              <NoticeItem
                label="Предстоящих экзаменов"
                value={stats?.upcomingExams || 0}
                href="/admin/exams"
                color="#8b5cf6"
              />
              <NoticeItem
                label="Новых записей о поведении"
                value={stats?.recentBehaviorNotes || 0}
                href="/admin/student-management?tab=behavior"
                color="#ef4444"
              />
              <NoticeItem
                label="Новых заявок на поступление"
                value={stats?.pendingAdmissions || 0}
                href="/admin/admissions"
                color="#f59e0b"
              />
            </div>
          </div>

          {/* Успеваемость */}
          <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-5">
            <h2 className="text-sm font-black text-[#17172F] mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              Успеваемость
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Средний балл</span>
                <span className="text-lg font-black text-[#17172F]">{stats?.averageGrade?.toFixed(1) || '0.0'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Оценок сегодня</span>
                <span className="text-lg font-black text-[#17172F]">{stats?.todayGrades || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Значков получено</span>
                <span className="text-lg font-black text-[#17172F]">{stats?.totalBadges || 0}</span>
              </div>
            </div>
          </div>

          {/* Быстрая статистика */}
          <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-5">
            <h2 className="text-sm font-black text-[#17172F] mb-3">Сегодня</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Присутствуют</span>
                <span className="text-lg font-black text-[#17172F]">{stats?.activeStudents || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Всего уроков</span>
                <span className="text-lg font-black text-[#17172F]">{stats?.todayLessons || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600">Оценок выставлено</span>
                <span className="text-lg font-black text-[#17172F]">{stats?.todayGrades || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// КОМПОНЕНТЫ
// ============================================================================

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  bg,
  trend,
}: {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  color: string
  bg: string
  trend?: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <div className="text-3xl font-black text-[#17172F] mb-1">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
      {trend && <div className="text-xs text-slate-500 mt-2">{trend}</div>}
    </div>
  )
}

function QuickActionCard({
  title,
  description,
  icon: Icon,
  href,
  color,
  bg,
}: {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  href: string
  color: string
  bg: string
}) {
  return (
    <Link
      href={href}
      className="block bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-lg hover:border-[#334155]/20 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#334155] group-hover:translate-x-1 transition-all" />
      </div>
      <div className="text-sm font-black text-[#17172F] mb-1">{title}</div>
      <div className="text-xs text-slate-500">{description}</div>
    </Link>
  )
}

function NoticeItem({
  label,
  value,
  href,
  color,
}: {
  label: string
  value: number
  href: string
  color: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F7F8FC] transition-colors group"
    >
      <span className="text-xs text-slate-600">{label}</span>
      <div className="flex items-center gap-2">
        <span
          className="text-sm font-black px-2 py-1 rounded-lg"
          style={{ background: color + '20', color }}
        >
          {value}
        </span>
        <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-[#334155] transition-colors" />
      </div>
    </Link>
  )
}
