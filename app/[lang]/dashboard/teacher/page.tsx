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
const COLORS = ['#7856D9','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6','#8b5cf6','#14b8a6']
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
  const [collapsed, setCollapsed] = useState<string[]>([])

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
        bg-[#17172F] transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `} style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}>

        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7856D9] to-[#5B8DEF] flex items-center justify-center shadow-lg">
              <GraduationCap className="w-5 h-5 text-white" strokeWidth={2}/>
            </div>
            <div>
              <div className="text-sm font-black text-white tracking-tight">Bilimjolu</div>
              <div className="text-[10px] text-[#A8A8C8] font-medium tracking-widest uppercase">Учитель</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-[#A8A8C8] hover:text-white p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4"/>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {MENU.map(({ section, items }) => {
            const isCollapsed = collapsed.includes(section)
            return (
              <div key={section} className="mb-1">
                <button
                  onClick={() => toggle(section)}
                  className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-bold text-[#A8A8C8]/60 uppercase tracking-widest hover:text-[#A8A8C8] transition-colors">
                  {section}
                  {isCollapsed ? <ChevronRight className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                </button>
                {!isCollapsed && items.map(({ icon: Icon, label, id }) => {
                  const isActive = active === id
                  return (
                    <button key={id} onClick={() => { onNav(id as TabId); onClose() }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left
                        ${isActive ? 'bg-[#7856D9] text-white shadow-md shadow-purple-900/40' : 'text-[#A8A8C8] hover:text-white hover:bg-white/[0.08]'}`}>
                      <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={isActive ? 2.5 : 2}/>
                      <span className="truncate">{label}</span>
                      {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60"/>}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="flex-shrink-0 px-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#A8A8C8] hover:text-white hover:bg-white/[0.08] transition-all">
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
    <div className="rounded-2xl p-4" style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
        <Icon className="w-4 h-4" style={{ color }} strokeWidth={2}/>
      </div>
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-xs text-[#A8A8C8] mt-0.5">{label}</div>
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
    <div className="rounded-xl overflow-hidden transition-all"
      style={{
        background: '#17172F',
        border: `1px solid ${post.isFeatured ? `${accent}44` : 'rgba(255,255,255,0.06)'}`,
        boxShadow: post.isFeatured ? `0 0 20px ${accent}18` : undefined,
      }}>
      {post.isFeatured && (
        <div className="h-0.5" style={{ background: `linear-gradient(90deg,${accent},${accent}66,transparent)` }}/>
      )}
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          {post.isFeatured && (
            <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wide"
              style={{ background: `${accent}22`, color: accent }}>
              📌 Важное
            </span>
          )}
          {date && <span className="text-[10px] text-[#A8A8C8]/50">{date}</span>}
        </div>
        <div className="text-sm font-bold text-white leading-snug">{post.title}</div>
        {post.body && (
          <>
            <p className={`text-xs mt-1 leading-relaxed text-[#A8A8C8]/70 ${open ? 'whitespace-pre-wrap' : 'line-clamp-2'}`}>
              {post.body}
            </p>
            {post.body.length > 100 && (
              <button onClick={() => setOpen(!open)}
                className="text-[11px] font-bold mt-1 hover:underline transition-colors"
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
        style={{ background: 'rgba(120,86,217,0.12)', border: '1px solid rgba(120,86,217,0.2)' }}>
        <Settings className="w-7 h-7 text-[#7856D9]"/>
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
      <div className="flex items-center justify-center py-32 gap-3 text-[#A8A8C8]/50">
        <Loader2 className="w-6 h-6 animate-spin"/>
        <span className="text-sm">Загрузка...</span>
      </div>
    )
  }
  if (!data) return null

  const { stats, announcements, news, events, classes, assignments } = data

  return (
    <div className="space-y-6">

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard icon={Users}        label="Учеников"      value={stats.studentCount}    color="#7856D9" bg="rgba(120,86,217,0.15)"/>
        <StatCard icon={BookOpen}     label="Классов"       value={stats.classCount}       color="#06b6d4" bg="rgba(6,182,212,0.12)"/>
        <StatCard icon={FileText}     label="Заданий"       value={stats.assignmentCount}  color="#f59e0b" bg="rgba(245,158,11,0.12)"/>
        <StatCard icon={GraduationCap}label="Учителей"      value={stats.teacherCount}     color="#10b981" bg="rgba(16,185,129,0.12)"/>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">

          {/* Announcements */}
          {announcements.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 rounded-full" style={{ background: 'linear-gradient(to bottom,#f59e0b,#d97706)' }}/>
                <Megaphone className="w-4 h-4 text-[#f59e0b]"/>
                <h2 className="text-sm font-black text-white">Объявления</h2>
                <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24' }}>
                  {announcements.length}
                </span>
              </div>
              <div className="space-y-2">
                {announcements.map(p => <PostCard key={p.id} post={p} accent="#f59e0b"/>)}
              </div>
            </section>
          )}

          {/* Classes */}
          {classes.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 rounded-full" style={{ background: 'linear-gradient(to bottom,#7856D9,#5B8DEF)' }}/>
                <BookOpen className="w-4 h-4 text-[#7856D9]"/>
                <h2 className="text-sm font-black text-white">Классы</h2>
              </div>
              <div className="rounded-2xl overflow-hidden" style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="grid grid-cols-[2fr_1fr_1fr] gap-4 px-5 py-2.5"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.02)' }}>
                  {['Класс','Учеников','Классный рук.'].map(h => (
                    <div key={h} className="text-[10px] font-bold text-[#A8A8C8]/50 uppercase tracking-wide">{h}</div>
                  ))}
                </div>
                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.03)' }}>
                  {classes.map(c => (
                    <div key={c.id} className="grid grid-cols-[2fr_1fr_1fr] gap-4 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                          style={{ background: avatarColor(c.name) }}>
                          {c.gradeLevel}
                        </div>
                        <span className="text-sm font-bold text-white">{c.name}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(120,86,217,0.15)', color: '#a78bfa' }}>
                          <Users className="w-2.5 h-2.5"/>{c.studentCount}
                        </span>
                      </div>
                      <div className="flex items-center text-xs text-[#A8A8C8]/60 truncate">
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
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 rounded-full" style={{ background: 'linear-gradient(to bottom,#06b6d4,#0891b2)' }}/>
                <FileText className="w-4 h-4 text-[#06b6d4]"/>
                <h2 className="text-sm font-black text-white">Последние задания</h2>
              </div>
              <div className="rounded-2xl overflow-hidden" style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-3 px-5 py-2.5"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.02)' }}>
                  {['Задание','Класс','Срок','Сдано'].map(h => (
                    <div key={h} className="text-[10px] font-bold text-[#A8A8C8]/50 uppercase tracking-wide">{h}</div>
                  ))}
                </div>
                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.03)' }}>
                  {assignments.map(a => (
                    <div key={a.id} className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{a.title}</div>
                        <div className="text-[10px] text-[#A8A8C8]/50 truncate">{a.subject}</div>
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(120,86,217,0.15)', color: '#a78bfa' }}>
                          {a.className}
                        </span>
                      </div>
                      <div className="flex items-center text-xs text-[#A8A8C8]/60">
                        {a.dueAt ? new Date(a.dueAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) : '—'}
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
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
        <div className="space-y-5">

          {/* News */}
          {news.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Newspaper className="w-4 h-4 text-[#4f46e5]"/>
                <h3 className="text-sm font-black text-white">Новости</h3>
              </div>
              <div className="space-y-2">
                {news.map(p => <PostCard key={p.id} post={p} accent="#4f46e5"/>)}
              </div>
            </section>
          )}

          {/* Events */}
          {events.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <CalendarClock className="w-4 h-4 text-[#10b981]"/>
                <h3 className="text-sm font-black text-white">Мероприятия</h3>
              </div>
              <div className="space-y-2">
                {events.map(p => (
                  <div key={p.id} className="flex items-start gap-3 px-4 py-3 rounded-xl"
                    style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: 'rgba(16,185,129,0.12)' }}>
                      <CalendarClock className="w-3.5 h-3.5 text-[#10b981]"/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-white leading-snug line-clamp-2">{p.title}</div>
                      {p.publishedAt && (
                        <div className="text-[10px] text-[#A8A8C8]/50 mt-0.5">
                          {new Date(p.publishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Quick links */}
          <section>
            <h3 className="text-sm font-black text-white mb-3">Быстрые действия</h3>
            <div className="space-y-2">
              {[
                { icon: FileText,     label: 'Создать задание',    id: 'assignments', color: '#06b6d4' },
                { icon: BarChart3,    label: 'Выставить оценки',   id: 'grades',      color: '#f59e0b' },
                { icon: ClipboardList,label: 'Отметить посещ.',    id: 'attendance',  color: '#10b981' },
                { icon: BookCopy,     label: 'Загрузить материал', id: 'materials',   color: '#7856D9' },
              ].map(({ icon: Icon, label, id, color }) => (
                <button key={id}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#A8A8C8] hover:text-white transition-all group"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all group-hover:scale-110"
                    style={{ background: `${color}18` }}>
                    <Icon className="w-3.5 h-3.5" style={{ color }}/>
                  </div>
                  {label}
                  <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"/>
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
    <div className="min-h-screen flex" style={{ background: '#0f0f1e', fontFamily: 'var(--font-geist-sans,system-ui,sans-serif)' }}>

      {/* Sidebar */}
      <div className="hidden lg:block w-64 min-w-[256px] h-screen sticky top-0">
        <Sidebar open={false} onClose={() => {}} active={active} onNav={setActive}/>
      </div>
      <Sidebar open={sideOpen} onClose={() => setSideOpen(false)} active={active} onNav={setActive}/>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center gap-3 px-5 py-3"
          style={{ background: 'rgba(15,15,30,0.95)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>

          <button className="lg:hidden p-2 rounded-xl transition-colors hover:bg-white/5 text-[#A8A8C8]"
            onClick={() => setSideOpen(!sideOpen)}>
            {sideOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
          </button>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7856D9] to-[#5B8DEF] flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-4 h-4 text-white" strokeWidth={2}/>
            </div>
            <span className="text-sm font-black text-white">Bilimjolu</span>
          </div>

          {/* Breadcrumb */}
          <div className="hidden lg:flex items-center gap-2 text-sm">
            <span className="text-[#A8A8C8]/50">Учитель</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#A8A8C8]/30"/>
            <span className="font-bold text-white">{TAB_LABELS[active]}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={fetchData}
              className="p-2 rounded-xl text-[#A8A8C8] hover:text-white hover:bg-white/[0.08] transition-all"
              title="Обновить">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}/>
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
              style={{ background: 'rgba(120,86,217,0.12)', border: '1px solid rgba(120,86,217,0.2)' }}>
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#7856D9] to-[#5B8DEF] flex items-center justify-center">
                <span className="text-[9px] font-black text-white">У</span>
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-bold text-white leading-none">Учитель</div>
                <div className="text-[9px] text-[#A8A8C8] leading-none mt-0.5">bilimjolu.kg</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-5 lg:p-6 overflow-y-auto">

          {active !== 'dashboard' && (
            <div className="flex items-center gap-2 mb-5">
              <button onClick={() => setActive('dashboard')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
                style={{ background: 'rgba(120,86,217,0.12)', color: '#a78bfa', border: '1px solid rgba(120,86,217,0.2)' }}>
                <LayoutDashboard className="w-3.5 h-3.5"/>
                Дашборд
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#A8A8C8]/30"/>
              <span className="text-sm font-bold text-white">{TAB_LABELS[active]}</span>
            </div>
          )}

          {active === 'dashboard' && (
            <DashboardView data={data} loading={loading} onRefresh={fetchData}/>
          )}

          {/* Announcements standalone tab */}
          {active === 'announcements' && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.15)' }}>
                  <Megaphone className="w-4 h-4 text-[#f59e0b]"/>
                </div>
                <div>
                  <h1 className="text-xl font-black text-white">Объявления</h1>
                  <p className="text-sm text-[#A8A8C8] mt-0.5">Объявления от администрации</p>
                </div>
              </div>
              {loading && !data && <div className="flex items-center gap-2 py-16 justify-center text-[#A8A8C8]/50"><Loader2 className="w-5 h-5 animate-spin"/></div>}
              {data && data.announcements.length === 0 && (
                <div className="flex flex-col items-center py-20 gap-3 text-[#A8A8C8]/40">
                  <Megaphone className="w-10 h-10 opacity-30"/>
                  <span className="text-sm font-semibold">Объявлений нет</span>
                </div>
              )}
              <div className="max-w-2xl space-y-3">
                {data?.announcements.map(p => <PostCard key={p.id} post={p} accent="#f59e0b"/>)}
              </div>
            </div>
          )}

          {/* News standalone tab */}
          {active === 'news' && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(79,70,229,0.15)' }}>
                  <Newspaper className="w-4 h-4 text-[#4f46e5]"/>
                </div>
                <div>
                  <h1 className="text-xl font-black text-white">Новости</h1>
                  <p className="text-sm text-[#A8A8C8] mt-0.5">Новости школы</p>
                </div>
              </div>
              {data && data.news.length === 0 && (
                <div className="flex flex-col items-center py-20 gap-3 text-[#A8A8C8]/40">
                  <Newspaper className="w-10 h-10 opacity-30"/>
                  <span className="text-sm font-semibold">Новостей нет</span>
                </div>
              )}
              <div className="max-w-2xl space-y-3">
                {data?.news.map(p => <PostCard key={p.id} post={p} accent="#4f46e5"/>)}
              </div>
            </div>
          )}

          {/* Events standalone tab */}
          {active === 'events' && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.12)' }}>
                  <CalendarClock className="w-4 h-4 text-[#10b981]"/>
                </div>
                <div>
                  <h1 className="text-xl font-black text-white">Мероприятия</h1>
                  <p className="text-sm text-[#A8A8C8] mt-0.5">Школьные мероприятия</p>
                </div>
              </div>
              {data && data.events.length === 0 && (
                <div className="flex flex-col items-center py-20 gap-3 text-[#A8A8C8]/40">
                  <CalendarClock className="w-10 h-10 opacity-30"/>
                  <span className="text-sm font-semibold">Мероприятий нет</span>
                </div>
              )}
              <div className="max-w-2xl space-y-3">
                {data?.events.map(p => (
                  <div key={p.id} className="flex items-start gap-3 px-4 py-4 rounded-xl"
                    style={{ background: '#17172F', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(16,185,129,0.12)' }}>
                      <CalendarClock className="w-4 h-4 text-[#10b981]"/>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{p.title}</div>
                      {p.body && <p className="text-xs text-[#A8A8C8]/60 mt-1 leading-relaxed">{p.body}</p>}
                      {p.publishedAt && (
                        <div className="text-[10px] text-[#A8A8C8]/40 mt-2">
                          {new Date(p.publishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Soon tabs */}
          {['classes','schedule','attendance','grades','assignments','materials','settings'].includes(active) && (
            <SoonView label={TAB_LABELS[active]}/>
          )}
        </main>
      </div>
    </div>
  )
}
