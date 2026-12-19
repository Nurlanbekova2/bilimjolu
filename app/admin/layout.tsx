'use client'

import React, { useState, Suspense } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  GraduationCap, LayoutDashboard, Users, BookOpen,
  Briefcase, Building2, BookMarked, CalendarDays, Clock,
  ClipboardList, BarChart3, FileText, FlaskConical, BookCopy,
  UserPlus, CreditCard, Banknote, Receipt, Megaphone,
  Newspaper, CalendarClock, MessageSquare, PieChart, FileBarChart2,
  ShieldCheck, Settings, ScrollText, LogOut, ChevronDown,
  ChevronRight, Bell, Menu, X, Search, Library, Link2, Trophy,
} from 'lucide-react'
import { Avatar } from '@/app/components/dashboard/Avatar'

// Wrapper component for pathname
function PathnameWrapper({ children }: { children: (pathname: string) => React.ReactNode }) {
  const pathname = usePathname()
  return <>{children(pathname)}</>
}

// ─── Menu structure ────────────────────────────────────────────────────────────
const MENU = [
  {
    section: 'Главная',
    items: [
      { icon: LayoutDashboard, label: 'Дашборд',       href: '/admin/dashboard' },
      { icon: Users,           label: 'Управление',    href: '/admin/student-management' },
    ],
  },
  {
    section: 'Участники',
    items: [
      { icon: Users,       label: 'Ученики',      href: '/admin/students' },
      { icon: BookOpen,    label: 'Учителя',       href: '/admin/teachers' },
      { icon: Briefcase,   label: 'Сотрудники',    href: '/admin/employees' },
    ],
  },
  {
    section: 'Учебный процесс',
    items: [
      { icon: Building2,    label: 'Классы',          href: '/admin/classes' },
      { icon: BookMarked,   label: 'Предметы',         href: '/admin/subjects' },
      { icon: Link2,        label: 'Закрепление учителей', href: '/admin/teaching' },
      { icon: CalendarDays, label: 'Учебные годы',     href: '/admin/academic-years' },
      { icon: Clock,        label: 'Расписание',       href: '/admin/schedule' },
      { icon: ClipboardList,label: 'Посещаемость',     href: '/admin/attendance' },
      { icon: BarChart3,    label: 'Оценки',           href: '/admin/grades' },
      { icon: FlaskConical, label: 'Экзамены',         href: '/admin/exams' },
      { icon: FileText,     label: 'Домашние задания', href: '/admin/assignments' },
      { icon: BookCopy,     label: 'Материалы',        href: '/admin/materials' },
      { icon: Library,      label: 'Библиотека',       href: '/admin/library' },
      { icon: Trophy,       label: 'Достижения',       href: '/admin/achievements' },
    ],
  },
  {
    section: 'Поступление',
    items: [
      { icon: UserPlus,     label: 'Приём учеников',   href: '/admin/admissions' },
    ],
  },
  {
    section: 'Финансы',
    items: [
      { icon: CreditCard,   label: 'Финансы',          href: '/admin/finance' },
      { icon: Banknote,     label: 'Платежи',          href: '/admin/payments' },
      { icon: Receipt,      label: 'Расходы',          href: '/admin/expenses' },
    ],
  },
  {
    section: 'Коммуникации',
    items: [
      { icon: Megaphone,    label: 'Объявления',       href: '/admin/announcements' },
      { icon: Newspaper,    label: 'Новости',          href: '/admin/news' },
      { icon: CalendarClock,label: 'Мероприятия',      href: '/admin/events' },
      { icon: MessageSquare,label: 'Сообщения',        href: '/admin/messages' },
    ],
  },
  {
    section: 'Аналитика',
    items: [
      { icon: PieChart,     label: 'Аналитика',        href: '/admin/analytics' },
      { icon: FileBarChart2,label: 'Отчёты',           href: '/admin/reports' },
    ],
  },
  {
    section: 'Система',
    items: [
      { icon: Settings,     label: 'Настройки',        href: '/admin/settings' },
      { icon: ScrollText,   label: 'Журнал действий',  href: '/admin/audit-log' },
    ],
  },
]

// ─── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const router = useRouter()
  const [collapsed, setCollapsed] = useState<string[]>([])

  function toggle(section: string) {
    setCollapsed(prev => prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section])
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin')
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 z-40 flex flex-col
        bg-[#17172F] transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
              <GraduationCap className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <div>
              <div className="text-sm font-black text-white tracking-tight">Bilimjolu</div>
              <div className="text-[10px] text-[#A8A8C8] font-medium tracking-widest uppercase">Администратор</div>
            </div>
          </Link>
          <button onClick={onClose} className="lg:hidden text-[#A8A8C8] hover:text-white p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5 scrollbar-thin scrollbar-thumb-white/10">
          {MENU.map(({ section, items }) => {
            const isCollapsed = collapsed.includes(section)
            return (
              <div key={section} className="mb-1">
                <button
                  onClick={() => toggle(section)}
                  className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-bold text-[#A8A8C8]/60 uppercase tracking-widest hover:text-[#A8A8C8] transition-colors"
                >
                  {section}
                  {isCollapsed
                    ? <ChevronRight className="w-3 h-3" />
                    : <ChevronDown className="w-3 h-3" />}
                </button>

                {!isCollapsed && items.map(({ icon: Icon, label, href }) => {
                  const active = pathname === href || (href !== '/admin/dashboard' && href !== '/admin' && pathname.startsWith(href))
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={onClose}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                        ${active
                          ? 'bg-[#334155] text-white shadow-md shadow-slate-900/40'
                          : 'text-[#A8A8C8] hover:text-white hover:bg-white/8'}
                      `}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={active ? 2.5 : 2} />
                      <span className="truncate">{label}</span>
                      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
                    </Link>
                  )
                })}
              </div>
            )
          })}
        </nav>

        {/* User / Logout */}
        <div className="border-t border-white/5 px-3 py-3 flex-shrink-0">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-1">
            <Avatar name="Администратор" size="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">Администратор</div>
              <div className="text-[10px] text-[#A8A8C8] truncate">admin@bilimjolu.kg</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#A8A8C8] hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" strokeWidth={2} />
            Выйти из системы
          </button>
        </div>
      </aside>
    </>
  )
}

// ─── Top header ────────────────────────────────────────────────────────────────
function TopHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname()

  // Derive page title from pathname
  const segment = pathname.split('/').pop() ?? 'dashboard'
  const TITLES: Record<string, string> = {
    admin: 'Главная', 'student-management': 'Управление учениками', dashboard: 'Главная панель', students: 'Ученики', parents: 'Родители',
    teachers: 'Учителя', employees: 'Сотрудники', classes: 'Классы',
    subjects: 'Предметы', teaching: 'Закрепление учителей', 'academic-years': 'Учебные годы', schedule: 'Расписание',
    attendance: 'Посещаемость', grades: 'Оценки', exams: 'Экзамены',
    assignments: 'Домашние задания', materials: 'Учебные материалы',
    admissions: 'Приём учеников', finance: 'Финансы', payments: 'Платежи',
    expenses: 'Расходы', announcements: 'Объявления', news: 'Новости',
    events: 'Мероприятия', messages: 'Сообщения', analytics: 'Аналитика',
    reports: 'Отчёты', roles: 'Роли и права', settings: 'Настройки',
    'audit-log': 'Журнал действий', library: 'Библиотека', achievements: 'Достижения',
  }

  return (
    <header className="h-16 bg-white border-b border-[#EEF0F8] flex items-center justify-between gap-3 px-4 sm:px-6 flex-shrink-0">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Открыть меню"
          className="lg:hidden flex-shrink-0 p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="truncate text-base sm:text-lg font-black text-[#17172F]">{TITLES[segment] ?? 'Панель'}</div>
          <div className="hidden truncate text-xs text-slate-400 sm:block">Bilimjolu · Система управления школой</div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-[#F7F8FC] border border-[#EEF0F8] rounded-xl px-3 py-2 w-56">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            placeholder="Быстрый поиск..."
            className="bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none flex-1 w-full"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl bg-[#F7F8FC] border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 hover:bg-[#F1ECFF] transition-all">
          <Bell className="w-4.5 h-4.5" strokeWidth={2} style={{ width: 18, height: 18 }} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F25B5B]" />
        </button>

        <Avatar name="Администратор" size="sm" />
      </div>
    </header>
  )
}

// ─── Layout ────────────────────────────────────────────────────────────────────
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>}>
      <PathnameWrapper>
        {(pathname) => {
          // Страницы входа и верификации — без сайдбара
          const isAuthPage = pathname === '/admin/login' || pathname === '/admin/verify'
          
          // Проверяем embed режим через URL параметр
          const isEmbedMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('embed') === 'true'

          if (isAuthPage) {
            return <>{children}</>
          }
          
          // В embed режиме показываем только контент без sidebar и header
          if (isEmbedMode) {
            return (
              <div className="min-h-screen bg-[#F7F8FC] p-6">
                {children}
              </div>
            )
          }

          return (
            <div className="flex h-dvh bg-[#F7F8FC] overflow-hidden">
              <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} pathname={pathname} />

              {/* Main area offset by sidebar width on large screens */}
              <div className="flex-1 flex flex-col lg:ml-64 min-w-0">
                <TopHeader onMenuClick={() => setSidebarOpen(true)} />
                <main className="flex-1 overflow-y-auto p-4 sm:p-6">
                  {children}
                </main>
              </div>
            </div>
          )
        }}
      </PathnameWrapper>
    </Suspense>
  )
}
