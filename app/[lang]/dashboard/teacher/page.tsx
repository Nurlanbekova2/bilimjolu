'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  GraduationCap, LayoutDashboard, BookOpen, Users, CalendarDays,
  ClipboardList, BarChart3, FileText, BookCopy, Megaphone,
  Newspaper, CalendarClock, Settings, LogOut, Menu, X,
  ChevronDown, ChevronRight, Bell, RefreshCw, Loader2,
  Award, Clock, Hash, Star, Zap, TrendingUp, CheckCircle2,
} from 'lucide-react'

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
function initials(s: string)    { return s.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase() }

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
      { icon: BookOpen,      label: 'Мои классы',         id: 'classes'     },
      { icon: CalendarDays,  label: 'Расписание',         id: 'schedule'    },
      { icon: ClipboardList, label: 'Посещаемость',       id: 'attendance'  },
      { icon: BarChart3,     label: 'Оценки',             id: 'grades'      },
      { icon: FileText,      label: 'Задания',            id: 'assignments' },
      { icon: BookCopy,      label: 'Материалы',          id: 'materials'   },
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

type TabId = 'dashboard' | 'classes' | 'schedule' | 'attendance' | 'grades'
  | 'assignments' | 'materials' | 'announcements' | 'news' | 'events' | 'settings'

// ─── Sidebar ────────────────────────────────────────────────────────────────────
function Sidebar({
  open, onClose, active, onNav,
}: {
  open: boolean; onClose: () => void; active: TabId; onNav: (id: TabId) => void
}) {
  const router = useRouter()
  const [collapsed, setCollapsed] = useState<string[]>(['Коммуникации', 'Настройки'])

  function toggle(s: string) {
    setCollapsed(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  async function handleLogout() {
    await signOut({ redirect: false })
    router.push('/register')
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
              <div className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Учитель</div>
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
                  {section}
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
                      <span className="truncate">{label}</span>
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
            Выйти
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
              📌 Важное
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
function SoonView({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-28 gap-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{ background: 'rgba(51,65,85,0.12)', border: '1px solid rgba(51,65,85,0.2)' }}>
        <Settings className="w-7 h-7 text-[#334155]"/>
      </div>
      <div className="text-base font-black text-white">{label}</div>
      <div className="text-sm text-[#A8A8C8]/50">Раздел в разработке</div>
    </div>
  )
}

// ─── Dashboard view ─────────────────────────────────────────────────────────────
function DashboardView({ data, loading, onRefresh }: {
  data: DashData | null; loading: boolean; onRefresh: () => void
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
                { icon: FileText,     label: 'Создать задание',    id: 'assignments', color: '#06b6d4' },
                { icon: BarChart3,    label: 'Выставить оценки',   id: 'grades',      color: '#f59e0b' },
                { icon: ClipboardList,label: 'Отметить посещ.',    id: 'attendance',  color: '#10b981' },
                { icon: BookCopy,     label: 'Загрузить материал', id: 'materials',   color: '#334155' },
              ].map(({ icon: Icon, label, id, color }) => (
                <Link key={id} href={`/admin/${id}`}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-slate-600 hover:text-[#17172F] transition-all group bg-white border-2 border-[#EEF0F8] hover:border-[#334155]/20 hover:shadow-md"
                  >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 shadow-sm"
                    style={{ background: `${color}15` }}>
                    <Icon className="w-4 h-4" style={{ color }}/>
                  </div>
                  {label}
                  <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"/>
                </Link>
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

  const [sideOpen, setSideOpen] = useState(false)
  const [active,   setActive]   = useState<TabId>('dashboard')
  const [data,     setData]     = useState<DashData | null>(null)
  const [loading,  setLoading]  = useState(true)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/teacher/dashboard')
      const json = await res.json()
      if (json.success) setData(json as DashData)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const TAB_LABELS: Record<TabId, string> = {
    dashboard: 'Дашборд', classes: 'Мои классы', schedule: 'Расписание',
    attendance: 'Посещаемость', grades: 'Оценки', assignments: 'Задания',
    materials: 'Материалы', announcements: 'Объявления', news: 'Новости',
    events: 'Мероприятия', settings: 'Настройки профиля',
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#F7F8FC] to-[#E8EAF6]">

      {/* Sidebar */}
      <div className="hidden lg:block w-64 min-w-[256px] h-screen sticky top-0">
        <Sidebar open={false} onClose={() => {}} active={active} onNav={setActive}/>
      </div>
      <Sidebar open={sideOpen} onClose={() => setSideOpen(false)} active={active} onNav={setActive}/>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center gap-3 px-5 py-4 bg-white border-b border-[#EEF0F8] shadow-sm">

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
            <span className="text-slate-400 font-semibold">Учитель</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300"/>
            <span className="font-black text-[#17172F]">{TAB_LABELS[active]}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={fetchData}
              className="p-2.5 rounded-xl text-slate-500 hover:text-[#334155] hover:bg-slate-100 transition-all shadow-sm border border-[#EEF0F8]"
              title="Обновить">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}/>
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#F7F8FC] to-[#EEF0F8] border border-[#EEF0F8] shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-md">
                <span className="text-[10px] font-black text-white">У</span>
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-black text-[#17172F] leading-none">Учитель</div>
                <div className="text-[9px] text-slate-400 leading-none mt-0.5 font-semibold">bilimjolu.kg</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-5 lg:p-8 overflow-y-auto">

          {active !== 'dashboard' && (
            <div className="flex items-center gap-2 mb-6">
              <button onClick={() => setActive('dashboard')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105 bg-white border-2 border-[#EEF0F8] text-slate-600 hover:text-[#334155] hover:border-[#334155]/20 shadow-sm">
                <LayoutDashboard className="w-3.5 h-3.5"/>
                Дашборд
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300"/>
              <span className="text-sm font-black text-[#17172F]">{TAB_LABELS[active]}</span>
            </div>
          )}

          {active === 'dashboard' && (
            <DashboardView data={data} loading={loading} onRefresh={fetchData}/>
          )}

          {/* Announcements standalone tab */}
          {active === 'announcements' && (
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
          {active === 'news' && (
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
          {active === 'events' && (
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

          {/* Redirect tabs to admin pages */}
          {active === 'classes' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#334155] to-[#5B8DEF] flex items-center justify-center shadow-lg">
                  <BookOpen className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Мои классы</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Перейдите в админ-панель для управления классами</p>
                </div>
              </div>
              <Link href="/admin/classes"
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl text-sm font-bold bg-gradient-to-r from-[#334155] to-[#5B8DEF] text-white shadow-lg hover:scale-105 transition-all">
                <BookOpen className="w-5 h-5"/>
                Перейти к управлению классами
                <ChevronRight className="w-5 h-5"/>
              </Link>
            </div>
          )}
          
          {active === 'schedule' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#06b6d4] to-[#0891b2] flex items-center justify-center shadow-lg">
                  <CalendarDays className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Расписание</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Перейдите в админ-панель для управления расписанием</p>
                </div>
              </div>
              <Link href="/admin/schedule"
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl text-sm font-bold bg-gradient-to-r from-[#06b6d4] to-[#0891b2] text-white shadow-lg hover:scale-105 transition-all">
                <CalendarDays className="w-5 h-5"/>
                Перейти к расписанию
                <ChevronRight className="w-5 h-5"/>
              </Link>
            </div>
          )}
          
          {active === 'attendance' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#10b981] to-[#059669] flex items-center justify-center shadow-lg">
                  <ClipboardList className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Посещаемость</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Перейдите в админ-панель для управления посещаемостью</p>
                </div>
              </div>
              <Link href="/admin/attendance"
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl text-sm font-bold bg-gradient-to-r from-[#10b981] to-[#059669] text-white shadow-lg hover:scale-105 transition-all">
                <ClipboardList className="w-5 h-5"/>
                Перейти к посещаемости
                <ChevronRight className="w-5 h-5"/>
              </Link>
            </div>
          )}
          
          {active === 'grades' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f59e0b] to-[#d97706] flex items-center justify-center shadow-lg">
                  <BarChart3 className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Оценки</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Перейдите в админ-панель для управления оценками</p>
                </div>
              </div>
              <Link href="/admin/grades"
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl text-sm font-bold bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white shadow-lg hover:scale-105 transition-all">
                <BarChart3 className="w-5 h-5"/>
                Перейти к оценкам
                <ChevronRight className="w-5 h-5"/>
              </Link>
            </div>
          )}
          
          {active === 'assignments' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#7c3aed] flex items-center justify-center shadow-lg">
                  <FileText className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Задания</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Перейдите в админ-панель для управления заданиями</p>
                </div>
              </div>
              <Link href="/admin/assignments"
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl text-sm font-bold bg-gradient-to-r from-[#8b5cf6] to-[#7c3aed] text-white shadow-lg hover:scale-105 transition-all">
                <FileText className="w-5 h-5"/>
                Перейти к заданиям
                <ChevronRight className="w-5 h-5"/>
              </Link>
            </div>
          )}
          
          {active === 'materials' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#db2777] flex items-center justify-center shadow-lg">
                  <BookCopy className="w-6 h-6 text-white" strokeWidth={2.5}/>
                </div>
                <div>
                  <h1 className="text-3xl font-black text-[#17172F]">Материалы</h1>
                  <p className="text-sm text-slate-500 mt-0.5">Перейдите в админ-панель для управления материалами</p>
                </div>
              </div>
              <Link href="/admin/materials"
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl text-sm font-bold bg-gradient-to-r from-[#ec4899] to-[#db2777] text-white shadow-lg hover:scale-105 transition-all">
                <BookCopy className="w-5 h-5"/>
                Перейти к материалам
                <ChevronRight className="w-5 h-5"/>
              </Link>
            </div>
          )}
          
          {active === 'settings' && (
            <SoonView label={TAB_LABELS[active]}/>
          )}
        </main>
      </div>
    </div>
  )
}
