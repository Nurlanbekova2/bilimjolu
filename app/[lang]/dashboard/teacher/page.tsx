'use client'

// Force rebuild - 2024-12-10

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  GraduationCap, LayoutDashboard, BookOpen, Users,
  BarChart3, FileText, Megaphone, Newspaper, CalendarClock,
  Settings, LogOut, Menu, X, ChevronDown, ChevronRight,
  RefreshCw, Loader2, Clock, Pin, Moon, Sun, Languages,
} from 'lucide-react'
import MyClassesView from '@/app/components/teacher/MyClassesView'
import TeacherGrades from '@/app/components/teacher/TeacherGrades'
import TeacherAssignments from '@/app/components/teacher/TeacherAssignments'
import RoleSwitcher from '@/app/components/RoleSwitcher'

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Stats   { teacherCount: number; studentCount: number; classCount: number; assignmentCount: number }
interface Post    { id: string; title: string; body: string; isFeatured: boolean; publishedAt: string | null }
interface ClassItem { id: string; name: string; gradeLevel: number; studentCount: number; homeroomTeacher: string | null }
interface AssignItem {
  id: string; title: string; dueAt: string | null; className: string
  subject: string; teacher: string; submissionCount: number; maxScore: number | null
}

interface DashData {
  stats: Stats
  announcements: Post[]
  news: Post[]
  events: Post[]
  classes: ClassItem[]
  assignments: AssignItem[]
}

// ─── Colour helpers ─────────────────────────────────────────────────────────────
const COLORS = ['#334155','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6','#64748b','#14b8a6']
function avatarColor(s: string) { return COLORS[(s.charCodeAt(0)+(s.charCodeAt(1)||0)) % COLORS.length] }

// ─── Sidebar menu ───────────────────────────────────────────────────────────────
const MENU = [
  {
    section: 'Главная',
    items: [
      { icon: LayoutDashboard, label: 'Дашборд',         id: 'dashboard' },
    ],
  },
  {
    section: 'Учебный процесс',
    items: [
      { icon: BookOpen,      label: 'Мои классы',         id: 'my-classes'  },
      { icon: BarChart3,     label: 'Оценки',             id: 'grades'      },
      { icon: FileText,      label: 'Задания',            id: 'assignments' },
    ],
  },
  {
    section: 'Коммуникации',
    items: [
      { icon: Megaphone,    label: 'Объявления',          id: 'announcements' },
      { icon: Newspaper,    label: 'Новости',             id: 'news'          },
      { icon: CalendarClock,label: 'Мероприятия',         id: 'events'        },
    ],
  },
  {
    section: 'Настройки',
    items: [
      { icon: Settings, label: 'Настройки профиля',       id: 'settings'  },
    ],
  },
]

type TabId = 'dashboard' | 'my-classes' | 'grades' | 'schedule' | 'attendance'
  | 'assignments' | 'materials' | 'announcements' | 'news' | 'events' | 'settings'

// ─── Sidebar ────────────────────────────────────────────────────────────────────
function Sidebar({
  open, onClose, active, onNav, lang,
}: {
  open: boolean; onClose: () => void; active: TabId; onNav: (id: TabId) => void; lang: string
}) {
  const router = useRouter()
  const [collapsed, setCollapsed] = useState<string[]>(['Коммуникации', 'Настройки'])
  const labels: Record<string, Record<string, string>> = {
    ru: {},
    kg: { 'Главная': 'Башкы бет', 'Учебный процесс': 'Окуу процесси', 'Коммуникации': 'Байланыш', 'Настройки': 'Жөндөөлөр', 'Дашборд': 'Башкаруу панели', 'Мои классы': 'Менин класстарым', 'Оценки': 'Баалар', 'Задания': 'Тапшырмалар', 'Объявления': 'Жарыялар', 'Новости': 'Жаңылыктар', 'Мероприятия': 'Иш-чаралар', 'Настройки профиля': 'Профиль жөндөөлөрү', 'Выйти': 'Чыгуу', 'Учитель': 'Мугалим' },
    en: { 'Главная': 'Main', 'Учебный процесс': 'Learning', 'Коммуникации': 'Communication', 'Настройки': 'Settings', 'Дашборд': 'Dashboard', 'Мои классы': 'My classes', 'Оценки': 'Grades', 'Задания': 'Assignments', 'Объявления': 'Announcements', 'Новости': 'News', 'Мероприятия': 'Events', 'Настройки профиля': 'Profile settings', 'Выйти': 'Sign out', 'Учитель': 'Teacher' },
  }
  const tr = (value: string) => labels[lang]?.[value] ?? value

  function toggle(s: string) {
    setCollapsed(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  async function handleLogout() {
    await signOut({ redirect: false })
    router.push(`/${lang}/register`)
  }

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose}/>}

      <aside className={`
        fixed top-0 left-0 h-full w-64 z-40 flex flex-col
        bg-white border-r border-[#EEF0F8] shadow-xl transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>

        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 flex-shrink-0 border-b border-[#EEF0F8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
              <GraduationCap className="w-5 h-5 text-white" strokeWidth={2.5}/>
            </div>
            <div>
              <div className="text-sm font-black text-[#17172F] tracking-tight">Bilimjolu</div>
              <div className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">{tr('Учитель')}</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-[#17172F] p-1.5 rounded-lg hover:bg-slate-100 transition-all">
            <X className="w-4 h-4"/>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {MENU.map(({ section, items }) => {
            const isCollapsed = collapsed.includes(section)
            return (
              <div key={section} className="mb-2">
                <button
                  onClick={() => toggle(section)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors rounded-lg hover:bg-slate-50">
                  {tr(section)}
                  {isCollapsed ? <ChevronRight className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                </button>
                {!isCollapsed && items.map(({ icon: Icon, label, id }) => {
                  const isActive = active === id
                  return (
                    <button key={id} onClick={() => { onNav(id as TabId); onClose() }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 text-left group
                        ${isActive 
                          ? 'bg-gradient-to-r from-[#334155] to-[#475569] text-white shadow-lg shadow-[#334155]/30' 
                          : 'text-slate-600 hover:text-[#17172F] hover:bg-gradient-to-r hover:from-[#F7F8FC] hover:to-[#EEF0F8]'
                        }`}>
                      <Icon className="w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110" strokeWidth={isActive ? 2.5 : 2}/>
                      <span className="truncate">{tr(label)}</span>
                      {isActive && <div className="ml-auto w-2 h-2 rounded-full bg-white shadow-lg"/>}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="flex-shrink-0 px-3 py-3 border-t border-[#EEF0F8]">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all">
            <LogOut className="w-4 h-4"/>
            {tr('Выйти')}
          </button>
        </div>
      </aside>
    </>
  )
}

// ─── Stat card ──────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, bg }: {
  icon: React.ElementType; label: string; value: number | string; color: string; bg: string
}) {
  return (
          <div className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg hover:shadow-xl transition-all group">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110" style={{ background: bg }}>
        <Icon className="w-6 h-6" style={{ color }} strokeWidth={2.5}/>
      </div>
      <div className="text-4xl font-black text-[#17172F] mb-1">{value}</div>
      <div className="text-xs text-slate-400 uppercase tracking-wide font-bold">{label}</div>
    </div>
  )
}

// ─── Post card ──────────────────────────────────────────────────────────────────
function PostCard({ post, accent }: { post: Post; accent: string }) {
  const [open, setOpen] = useState(false)
  const date = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
    : ''
  return (
    <div className="bg-white rounded-2xl overflow-hidden transition-all shadow-lg hover:shadow-xl border-2 group"
      style={{
        borderColor: post.isFeatured ? accent : '#EEF0F8',
      }}>
      {post.isFeatured && (
        <div className="h-1" style={{ background: `linear-gradient(90deg,${accent},${accent}88)` }}/>
      )}
      <div className="px-5 py-4">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {post.isFeatured && (
            <span className="text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wide"
              style={{ background: `${accent}18`, color: accent }}>
              <Pin className="inline h-4 w-4" /> Важное
            </span>
          )}
          {date && <span className="text-[10px] text-slate-400 font-semibold">{date}</span>}
        </div>
        <div className="text-base font-black text-[#17172F] leading-snug mb-1 group-hover:text-[#334155] transition-colors">{post.title}</div>
        {post.body && (
          <>
            <p className={`text-sm mt-2 leading-relaxed text-slate-600 ${open ? 'whitespace-pre-wrap' : 'line-clamp-2'}`}>
              {post.body}
            </p>
            {post.body.length > 100 && (
              <button onClick={() => setOpen(!open)}
                className="text-xs font-bold mt-2 hover:underline transition-colors"
                style={{ color: accent }}>
                {open ? 'Свернуть' : 'Читать далее'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ─── Soon placeholder ───────────────────────────────────────────────────────────
function TeacherSettingsView({ lang, darkMode, email, onThemeToggle, onLanguageChange }: {
  lang: string; darkMode: boolean; email?: string | null; onThemeToggle: () => void; onLanguageChange: (lang: string) => void
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#17172F]">Настройки профиля</h1>
        <p className="mt-1 text-sm text-slate-500">Управляйте языком, оформлением и текущим аккаунтом.</p>
      </div>
      <section className="rounded-2xl border border-[#EEF0F8] bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Users className="h-5 w-5"/></div>
          <div><h2 className="font-bold text-[#17172F]">Аккаунт учителя</h2><p className="text-sm text-slate-500">{email || 'Email не указан'}</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-[#EEF0F8] bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-bold text-[#17172F]">Язык интерфейса</h2>
        <select value={['ru', 'kg', 'en'].includes(lang) ? lang : 'ru'} onChange={event => onLanguageChange(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700 sm:max-w-xs">
          <option value="ru">Русский</option><option value="kg">Кыргызча</option><option value="en">English</option>
        </select>
      </section>
      <section className="rounded-2xl border border-[#EEF0F8] bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-bold text-[#17172F]">Оформление</h2>
        <button type="button" onClick={onThemeToggle} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#334155] to-[#5B8DEF] px-4 py-3 text-sm font-bold text-white shadow-sm">
          {darkMode ? <Sun className="h-4 w-4"/> : <Moon className="h-4 w-4"/>}
          {darkMode ? 'Включить светлую тему' : 'Включить тёмную тему'}
        </button>
      </section>
    </div>
  )
}

// ─── Dashboard view ─────────────────────────────────────────────────────────────
function DashboardView({ data, loading, onNav }: {
  data: DashData | null; loading: boolean; onNav: (id: TabId) => void
}) {
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-32 gap-3 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin"/>
        <span className="text-sm font-semibold">Загрузка...</span>
      </div>
    )
  }
  if (!data) return null

  const { stats, announcements, news, events, classes, assignments } = data

  return (
    <div className="space-y-8">

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
        <StatCard icon={Users}        label="Учеников"      value={stats.studentCount}    color="#334155" bg="rgba(51,65,85,0.1)"/>
        <StatCard icon={BookOpen}     label="Классов"       value={stats.classCount}       color="#06b6d4" bg="rgba(6,182,212,0.1)"/>
        <StatCard icon={FileText}     label="Заданий"       value={stats.assignmentCount}  color="#f59e0b" bg="rgba(245,158,11,0.1)"/>
        <StatCard icon={GraduationCap}label="Учителей"      value={stats.teacherCount}     color="#10b981" bg="rgba(16,185,129,0.1)"/>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">

          {/* Announcements */}
          {announcements.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f59e0b] to-[#f97316] flex items-center justify-center shadow-md">
                  <Megaphone className="w-5 h-5 text-white" strokeWidth={2.5}/>
                </div>
                <h2 className="text-xl font-black text-[#17172F]">Объявления</h2>
                <span className="ml-auto text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#f59e0b] border border-[#FDE68A]">
                  {announcements.length}
                </span>
              </div>
              <div className="space-y-3">
                {announcements.map(p => <PostCard key={p.id} post={p} accent="#f59e0b"/>)}
              </div>
            </section>
          )}

          {/* Classes */}
          {classes.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-md">
                  <BookOpen className="w-5 h-5 text-white" strokeWidth={2.5}/>
                </div>
                <h2 className="text-xl font-black text-[#17172F]">Классы</h2>
              </div>
              <div className="bg-white rounded-2xl overflow-hidden shadow-lg border-2 border-[#EEF0F8]">
                <div className="grid grid-cols-[2fr_1fr_1fr] gap-4 px-6 py-3 bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border-b-2 border-[#EEF0F8]">
                  {['Класс','Учеников','Классный рук.'].map(h => (
                    <div key={h} className="text-[10px] font-black text-slate-500 uppercase tracking-wider">{h}</div>
                  ))}
                </div>
                <div className="divide-y divide-[#EEF0F8]">
                  {classes.map(c => (
                    <div key={c.id} className="grid grid-cols-[2fr_1fr_1fr] gap-4 px-6 py-4 hover:bg-gradient-to-r hover:from-[#F7F8FC] hover:to-transparent transition-all group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black text-white shadow-md transition-transform group-hover:scale-110"
                          style={{ background: avatarColor(c.name) }}>
                          {c.gradeLevel}
                        </div>
                        <span className="text-sm font-black text-[#17172F] group-hover:text-[#334155] transition-colors">{c.name}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#F1F5F9] to-[#E2E8F0] text-slate-600 border border-[#E2E8F0]">
                          <Users className="w-3 h-3"/>{c.studentCount}
                        </span>
                      </div>
                      <div className="flex items-center text-xs text-slate-500 truncate font-semibold">
                        {c.homeroomTeacher ?? '—'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Assignments */}
          {assignments.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#06b6d4] to-[#0891b2] flex items-center justify-center shadow-md">
                  <FileText className="w-5 h-5 text-white" strokeWidth={2.5}/>
                </div>
                <h2 className="text-xl font-black text-[#17172F]">Последние задания</h2>
              </div>
              <div className="bg-white rounded-2xl overflow-hidden shadow-lg border-2 border-[#EEF0F8]">
                <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-3 px-6 py-3 bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border-b-2 border-[#EEF0F8]">
                  {['Задание','Класс','Срок','Сдано'].map(h => (
                    <div key={h} className="text-[10px] font-black text-slate-500 uppercase tracking-wider">{h}</div>
                  ))}
                </div>
                <div className="divide-y divide-[#EEF0F8]">
                  {assignments.map(a => (
                    <div key={a.id} className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-3 px-6 py-4 hover:bg-gradient-to-r hover:from-[#F7F8FC] hover:to-transparent transition-all group">
                      <div className="min-w-0">
                        <div className="text-sm font-black text-[#17172F] truncate group-hover:text-[#334155] transition-colors">{a.title}</div>
                        <div className="text-[10px] text-slate-400 truncate font-semibold mt-0.5">{a.subject}</div>
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#F1F5F9] to-[#E2E8F0] text-slate-600 border border-[#E2E8F0]">
                          {a.className}
                        </span>
                      </div>
                      <div className="flex items-center text-xs text-slate-500 font-semibold">
                        {a.dueAt ? new Date(a.dueAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) : '—'}
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#ECFDF5] to-[#D1FAE5] text-[#10b981] border border-[#A7F3D0]">
                          {a.submissionCount} {a.maxScore ? `/ ${a.maxScore}` : ''}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">

          {/* News */}
          {news.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Newspaper className="w-5 h-5 text-[#334155]"/>
                <h3 className="text-lg font-black text-[#17172F]">Новости</h3>
              </div>
              <div className="space-y-3">
                {news.map(p => <PostCard key={p.id} post={p} accent="#334155"/>)}
              </div>
            </section>
          )}

          {/* Events */}
          {events.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <CalendarClock className="w-5 h-5 text-[#10b981]"/>
                <h3 className="text-lg font-black text-[#17172F]">Мероприятия</h3>
              </div>
              <div className="space-y-3">
                {events.map(p => (
                  <div key={p.id} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-4 shadow-lg hover:shadow-xl transition-all group">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5] flex items-center justify-center transition-transform group-hover:scale-110">
                        <CalendarClock className="w-5 h-5 text-[#10b981]"/>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-black text-[#17172F] leading-snug line-clamp-2 group-hover:text-[#334155] transition-colors">{p.title}</div>
                        {p.publishedAt && (
                          <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                            {new Date(p.publishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Quick links */}
          <section>
            <h3 className="text-lg font-black text-[#17172F] mb-3">Быстрые действия</h3>
            <div className="space-y-2">
              {[
                { icon: FileText, label: 'Создать задание', id: 'assignments' as const, color: '#06b6d4' },
                { icon: BarChart3, label: 'Выставить оценки', id: 'grades' as const, color: '#f59e0b' },
              ].map(({ icon: Icon, label, id, color }) => (
                <button key={id} onClick={() => onNav(id)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-bold text-slate-600 hover:text-[#17172F] transition-all group bg-white border-2 border-[#EEF0F8] hover:border-[#334155]/20 hover:shadow-md">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 shadow-sm"
                    style={{ background: `${color}15` }}>
                    <Icon className="w-4 h-4" style={{ color }}/>
                  </div>
                  {label}
                  <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"/>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

// ─── Main page ──────────────────────────────────────────────────────────────────
export default function TeacherDashboardPage() {
  const params = useParams()
  const lang   = (params?.lang as string) ?? 'ru'
  const router = useRouter()
  const { data: session } = useSession()

  const [sideOpen, setSideOpen] = useState(false)
  const [active,   setActive]   = useState<TabId>('dashboard')
  const [data,     setData]     = useState<DashData | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [availableRoles, setAvailableRoles] = useState<Array<'student' | 'teacher' | 'guest'>>(['teacher'])
  const [approvalError, setApprovalError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDarkMode(window.localStorage.getItem('bilimjolu-teacher-theme') === 'dark')
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const copy = {
    ru: { teacher: 'Учитель', dashboard: 'Дашборд', classes: 'Мои классы', grades: 'Оценки', schedule: 'Расписание', attendance: 'Посещаемость', assignments: 'Задания', materials: 'Материалы', announcements: 'Объявления', news: 'Новости', events: 'Мероприятия', settings: 'Настройки профиля', theme: 'Переключить тему', language: 'Язык', refresh: 'Обновить' },
    kg: { teacher: 'Мугалим', dashboard: 'Башкаруу панели', classes: 'Менин класстарым', grades: 'Баалар', schedule: 'Жүгүртмө', attendance: 'Катышуу', assignments: 'Тапшырмалар', materials: 'Материалдар', announcements: 'Жарыялар', news: 'Жаңылыктар', events: 'Иш-чаралар', settings: 'Профиль жөндөөлөрү', theme: 'Теманы алмаштыруу', language: 'Тил', refresh: 'Жаңылоо' },
    en: { teacher: 'Teacher', dashboard: 'Dashboard', classes: 'My classes', grades: 'Grades', schedule: 'Schedule', attendance: 'Attendance', assignments: 'Assignments', materials: 'Materials', announcements: 'Announcements', news: 'News', events: 'Events', settings: 'Profile settings', theme: 'Toggle theme', language: 'Language', refresh: 'Refresh' },
  }[lang as 'ru' | 'kg' | 'en'] ?? {
    teacher: 'Учитель', dashboard: 'Дашборд', classes: 'Мои классы', grades: 'Оценки', schedule: 'Расписание', attendance: 'Посещаемость', assignments: 'Задания', materials: 'Материалы', announcements: 'Объявления', news: 'Новости', events: 'Мероприятия', settings: 'Настройки профиля', theme: 'Переключить тему', language: 'Язык', refresh: 'Обновить',
  }

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/teacher/dashboard')
      const json = await res.json()
      if (json.error === 'pending_approval') {
        setApprovalError(json.message || 'Ваш профиль ожидает одобрения администратора.')
        setLoadError(null)
      } else if (res.ok && json.success) {
        setData(json as DashData)
        setApprovalError(null)
        setLoadError(null)
      } else {
        setLoadError(json.message || 'Не удалось загрузить кабинет. Попробуйте обновить страницу.')
      }
    } catch { setLoadError('Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.') }
    finally { setLoading(false) }
  }, [])

  // Fetch available roles
  useEffect(() => {
    async function fetchRoles() {
      if (!session?.user?.id) return
      
      try {
        const res = await fetch('/api/user/roles')
        const json = await res.json()
        
        if (json.success && json.roles) {
          const roles: Array<'student' | 'teacher' | 'guest'> = []
          
          if (json.roles.includes('student') && json.isStudent) {
            roles.push('student')
          }
          if (json.roles.includes('teacher')) {
            roles.push('teacher')
          }
          roles.push('guest')
          
          setAvailableRoles(roles)
        }
      } catch (err) {
        console.error('Failed to fetch roles:', err)
      }
    }
    
    fetchRoles()
  }, [session?.user?.id])

  useEffect(() => { void Promise.resolve().then(fetchData) }, [fetchData])

  const TAB_LABELS: Record<TabId, string> = {
    dashboard: copy.dashboard, 'my-classes': copy.classes, grades: copy.grades, schedule: copy.schedule,
    attendance: copy.attendance, assignments: copy.assignments,
    materials: copy.materials, announcements: copy.announcements, news: copy.news,
    events: copy.events, settings: copy.settings,
  }

  return (
    <div className={`teacher-dashboard min-h-screen flex bg-gradient-to-br from-[#F7F8FC] to-[#E8EAF6] ${darkMode ? 'teacher-dashboard-dark' : ''}`}>

      {/* Sidebar */}
      <div className="hidden lg:block w-64 min-w-[256px] h-screen sticky top-0">
        <Sidebar open={false} onClose={() => {}} active={active} onNav={setActive} lang={lang}/>
      </div>
      <Sidebar open={sideOpen} onClose={() => setSideOpen(false)} active={active} onNav={setActive} lang={lang}/>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="teacher-dashboard-header sticky top-0 z-20 flex items-center gap-3 px-5 py-4 bg-white border-b border-[#EEF0F8] shadow-sm">

          <button className="lg:hidden p-2 rounded-xl transition-colors hover:bg-slate-100 text-slate-600"
            onClick={() => setSideOpen(!sideOpen)}>
            {sideOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
          </button>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-md">
              <GraduationCap className="w-4 h-4 text-white" strokeWidth={2.5}/>
            </div>
            <span className="text-sm font-black text-[#17172F]">Bilimjolu</span>
          </div>

          {/* Breadcrumb */}
          <div className="hidden lg:flex items-center gap-2 text-sm">
            <span className="text-slate-400 font-semibold">{copy.teacher}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300"/>
            <span className="font-black text-[#17172F]">{TAB_LABELS[active]}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Role Switcher */}
            {availableRoles.length > 1 && (
              <RoleSwitcher 
                currentRole="teacher" 
                availableRoles={availableRoles}
                lang={lang as 'ru' | 'kg' | 'en'}
              />
            )}

            <label className="teacher-dashboard-control flex items-center gap-1.5 rounded-xl border border-[#EEF0F8] bg-white px-2 py-2 text-slate-600 shadow-sm sm:gap-2 sm:px-2.5" title={copy.language}>
              <Languages className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{copy.language}</span>
              <select aria-label={copy.language} value={['ru', 'kg', 'en'].includes(lang) ? lang : 'ru'} onChange={event => router.push(`/${event.target.value}/dashboard/teacher`)} className="bg-transparent text-sm font-semibold outline-none">
                <option value="ru">RU</option><option value="kg">KG</option><option value="en">EN</option>
              </select>
            </label>
            <button type="button" onClick={() => setDarkMode(value => { const next = !value; window.localStorage.setItem('bilimjolu-teacher-theme', next ? 'dark' : 'light'); return next })}
              className="teacher-dashboard-control rounded-xl border border-[#EEF0F8] bg-white p-2.5 text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:text-blue-600" aria-label={copy.theme} title={copy.theme}>
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button onClick={() => { setLoading(true); setApprovalError(null); void fetchData() }}
              className="p-2.5 rounded-xl text-slate-500 hover:text-[#334155] hover:bg-slate-100 transition-all shadow-sm border border-[#EEF0F8]"
              title={copy.refresh} aria-label={copy.refresh}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}/>
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border border-[#EEF0F8] shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-md">
                <span className="text-[10px] font-black text-white">У</span>
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-black text-[#17172F] leading-none">{copy.teacher}</div>
                <div className="text-[9px] text-slate-400 leading-none mt-0.5 font-semibold">bilimjolu.kg</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-5 lg:p-8 overflow-y-auto">

          {/* Approval Pending Message */}
          {approvalError && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-8 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-md">
                    <Clock className="w-8 h-8 text-white" strokeWidth={2.5}/>
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-black text-slate-900 mb-2">Ожидание одобрения</h2>
                    <p className="text-slate-700 leading-relaxed mb-4">{approvalError}</p>
                    <div className="text-sm text-slate-600">
                      <p className="mb-2">Администратор школы должен одобрить ваш профиль учителя, прежде чем вы сможете:</p>
                      <ul className="list-disc list-inside space-y-1 ml-2">
                        <li>Ставить оценки ученикам</li>
                        <li>Добавлять учебные материалы</li>
                        <li>Управлять своими классами</li>
                        <li>Создавать задания</li>
                      </ul>
                    </div>
                    <div className="mt-6 flex items-center gap-3">
                      <button
                        onClick={() => { setLoading(true); void fetchData() }}
                        disabled={loading}
                        className="px-4 py-2 rounded-xl bg-white border-2 border-amber-200 text-sm font-bold text-slate-900 hover:bg-amber-50 transition-all shadow-sm disabled:opacity-50"
                      >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin inline mr-2"/> : <RefreshCw className="w-4 h-4 inline mr-2"/>}
                        Проверить статус
                      </button>
                      {availableRoles.length > 1 && (
                        <span className="text-xs text-slate-500">
                          Вы можете переключиться на другую роль используя меню в верхнем правом углу
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {loadError && !approvalError && (
            <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <span>{loadError}</span>
              <button type="button" onClick={() => { setLoading(true); void fetchData() }} className="rounded-lg bg-white px-3 py-2 font-bold text-slate-800 shadow-sm">Повторить</button>
            </div>
          )}

          {!approvalError && !loadError && active === 'dashboard' && (
            <DashboardView data={data} loading={loading} onNav={setActive}/>
          )}

          {/* Announcements standalone tab */}
          {!approvalError && active === 'announcements' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f59e0b] to-[#f97316] flex items-center justify-center shadow-lg">
                  <Megaphone className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Объявления</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Объявления от администрации</p>
                </div>
              </div>
              {loading && !data && <div className="flex items-center gap-2 py-16 justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin"/></div>}
              {data && data.announcements.length === 0 && (
                <div className="bg-white rounded-2xl border border-[#EEF0F8] p-20 text-center shadow-lg">
                  <Megaphone className="w-12 h-12 text-slate-200 mx-auto mb-3"/>
                  <span className="text-sm font-semibold text-slate-400">Объявлений нет</span>
                </div>
              )}
              <div className="max-w-3xl space-y-4">
                {data?.announcements.map(p => <PostCard key={p.id} post={p} accent="#f59e0b"/>)}
              </div>
            </div>
          )}

          {/* News standalone tab */}
          {!approvalError && active === 'news' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#334155] to-[#475569] flex items-center justify-center shadow-lg">
                  <Newspaper className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Новости</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Новости школы</p>
                </div>
              </div>
              {data && data.news.length === 0 && (
                <div className="bg-white rounded-2xl border border-[#EEF0F8] p-20 text-center shadow-lg">
                  <Newspaper className="w-12 h-12 text-slate-200 mx-auto mb-3"/>
                  <span className="text-sm font-semibold text-slate-400">Новостей нет</span>
                </div>
              )}
              <div className="max-w-3xl space-y-4">
                {data?.news.map(p => <PostCard key={p.id} post={p} accent="#334155"/>)}
              </div>
            </div>
          )}

          {/* Events standalone tab */}
          {!approvalError && active === 'events' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#10b981] to-[#22c55e] flex items-center justify-center shadow-lg">
                  <CalendarClock className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Мероприятия</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Школьные мероприятия</p>
                </div>
              </div>
              {data && data.events.length === 0 && (
                <div className="bg-white rounded-2xl border border-[#EEF0F8] p-20 text-center shadow-lg">
                  <CalendarClock className="w-12 h-12 text-slate-200 mx-auto mb-3"/>
                  <span className="text-sm font-semibold text-slate-400">Мероприятий нет</span>
                </div>
              )}
              <div className="max-w-3xl space-y-4">
                {data?.events.map(p => (
                  <div key={p.id} className="bg-white rounded-2xl border-2 border-[#EEF0F8] p-5 shadow-lg hover:shadow-xl transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5] flex items-center justify-center transition-transform group-hover:scale-110">
                        <CalendarClock className="w-6 h-6 text-[#10b981]" strokeWidth={2}/>
                      </div>
                      <div className="flex-1">
                        <div className="text-lg font-black text-[#17172F] mb-1 group-hover:text-[#334155] transition-colors">{p.title}</div>
                        {p.body && <p className="text-sm text-slate-600 mt-1 leading-relaxed">{p.body}</p>}
                        {p.publishedAt && (
                          <div className="text-xs text-slate-400 mt-2 font-semibold">
                            {new Date(p.publishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* My Classes - view all students and their grades */}
          {!approvalError && active === 'my-classes' && <MyClassesView />}
          
          {/* Grades - teacher can assign grades */}
          {!approvalError && active === 'grades' && <TeacherGrades />}
          
          {!approvalError && active === 'assignments' && <TeacherAssignments />}
          
          {active === 'settings' && (
            <TeacherSettingsView lang={lang} darkMode={darkMode} email={session?.user?.email} onLanguageChange={value => router.push(`/${value}/dashboard/teacher`)} onThemeToggle={() => setDarkMode(value => { const next = !value; window.localStorage.setItem('bilimjolu-teacher-theme', next ? 'dark' : 'light'); return next })}/>
          )}
        </main>
      </div>
    </div>
  )
}
