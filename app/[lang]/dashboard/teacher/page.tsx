'use client'

import { useCallback, useEffect, useState, type ElementType } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  BookMarked, BookOpen, CalendarClock, ClipboardList, Clock, GraduationCap, LayoutDashboard, Lock,
  LogOut, Menu, Moon, Newspaper, RefreshCw, ScrollText, Settings, Sun, Users, X,
} from 'lucide-react'
import RoleCards from '@/app/components/RoleCards'
import RoleSwitcher from '@/app/components/RoleSwitcher'
import MyClassesView from '@/app/components/teacher/MyClassesView'
import TeacherGrades from '@/app/components/teacher/TeacherGrades'
import TeacherHomeroom from '@/app/components/teacher/TeacherHomeroom'
import TeacherMessages from '@/app/components/teacher/TeacherMessages'
import TeacherLessons from '@/app/components/teacher/TeacherLessons'
import TeacherAssignments from '@/app/components/teacher/TeacherAssignments'
import TeacherSchedule from '@/app/components/teacher/TeacherSchedule'
import TeacherRegulations from '@/app/components/teacher/TeacherRegulations'
import { SchoolFeed, TeacherOverview, type DashData, type TabId } from '@/app/components/teacher/TeacherOverview'
import { Button, Card, ErrorBox, PageHeader, Spinner } from '@/app/components/teacher/ui'
import { TEACHER_T, toLang, type Lang, type TeacherDict } from '@/app/components/teacher/i18n'

const THEME_KEY = 'bilimjolu-theme'
const TABS: TabId[] = ['home', 'homeroom', 'lessons', 'classes', 'journal', 'assignments', 'review', 'schedule', 'regulations', 'feed', 'settings']

type NavItem = { id: TabId; icon: ElementType; label: keyof TeacherDict }
const NAV: { section: keyof TeacherDict; items: NavItem[] }[] = [
  { section: 'navMain', items: [{ id: 'home', icon: LayoutDashboard, label: 'home' }] },
  { section: 'navLearning', items: [
    { id: 'homeroom', icon: GraduationCap, label: 'homeroomClass' },
    { id: 'classes', icon: Users, label: 'classes' },
    { id: 'lessons', icon: BookOpen, label: 'lessons' },
    { id: 'journal', icon: BookMarked, label: 'journal' },
    { id: 'assignments', icon: ClipboardList, label: 'assignments' },
    { id: 'schedule', icon: CalendarClock, label: 'schedule' },
  ] },
  { section: 'navSchool', items: [
    { id: 'regulations', icon: ScrollText, label: 'regulations' },
    { id: 'feed', icon: Newspaper, label: 'feed' },
  ] },
  { section: 'navAccount', items: [{ id: 'settings', icon: Settings, label: 'settings' }] },
]

function readInitialTab(): TabId {
  if (typeof window === 'undefined') return 'home'
  const tab = new URLSearchParams(window.location.search).get('tab') as TabId | null
  return tab && TABS.includes(tab) ? tab : 'home'
}

export default function TeacherDashboardPage() {
  const params = useParams()
  const lang: Lang = toLang(params?.lang)
  const t = TEACHER_T[lang]
  const router = useRouter()
  const { data: session } = useSession()

  const [active, setActive] = useState<TabId>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(true)
  const [data, setData] = useState<DashData | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [roles, setRoles] = useState<Array<'student' | 'teacher' | 'guest'>>(['teacher', 'guest'])

  // Restore tab (from ?tab=) and saved theme after hydration.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActive(readInitialTab())
      const saved = window.localStorage.getItem(THEME_KEY) ?? window.localStorage.getItem('bilimjolu-teacher-theme')
      setDark(saved !== 'light')
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const navigate = useCallback((id: TabId) => {
    setActive(id)
    setMenuOpen(false)
    const url = new URL(window.location.href)
    if (id === 'home') url.searchParams.delete('tab')
    else url.searchParams.set('tab', id)
    window.history.replaceState(null, '', url)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/teacher/dashboard?lang=${lang}`, { cache: 'no-store' })
      const json = await res.json()
      if (json.error === 'pending_approval') {
        setPending(true); setLoadError('')
      } else if (res.ok && json.success) {
        setData(json as DashData); setPending(false); setLoadError('')
      } else {
        setLoadError(json.message || t.loadFailed)
      }
    } catch {
      setLoadError(t.network)
    } finally {
      setLoading(false)
    }
  }, [lang, t.loadFailed, t.network])

  useEffect(() => { void Promise.resolve().then(fetchData) }, [fetchData])

  useEffect(() => {
    if (!session?.user?.id) return
    let cancelled = false
    fetch('/api/user/roles').then(r => r.json()).then(json => {
      if (cancelled || !json.success || !Array.isArray(json.roles)) return
      const next: Array<'student' | 'teacher' | 'guest'> = []
      if (json.roles.includes('student') && json.isStudent) next.push('student')
      next.push('teacher', 'guest')
      setRoles(next)
    }).catch(() => {})
    return () => { cancelled = true }
  }, [session?.user?.id])

  function toggleTheme() {
    setDark(value => {
      const next = !value
      window.localStorage.setItem(THEME_KEY, next ? 'dark' : 'light')
      return next
    })
  }

  function changeLang(next: string) {
    const tab = active === 'home' ? '' : `?tab=${active}`
    router.push(`/${next}/dashboard/teacher${tab}`)
  }

  const currentLabel = NAV.flatMap(s => s.items).find(i => i.id === (active === 'review' ? 'assignments' : active))?.label ?? 'home'
  const needsData = !pending && !loadError
  const activeItem = NAV.flatMap(group => group.items).find(item => item.id === active)
  const activeLabel = activeItem ? (t[activeItem.label] as string) : ''
  const initials = (data?.teacher.name || session?.user?.name || 'У').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()

  const sidebar = (
    <div className="flex h-full flex-col bg-bj-navy text-white">
      <div className="flex items-center justify-between gap-3 px-5 py-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4ECDF] text-[#1A2744]"><GraduationCap className="h-5 w-5" /></span>
          <div>
            <div className="text-[15px] font-black leading-tight">Bilimjolu</div>
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4B78E]">{t.cabinet}</div>
          </div>
        </div>
        <button type="button" onClick={() => setMenuOpen(false)} className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden" aria-label={t.close}><X className="h-5 w-5" /></button>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
        {NAV.map(group => (
          <div key={group.section}>
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">{t[group.section] as string}</div>
            {group.items.map(item => {
              const isActive = active === item.id || (item.id === 'assignments' && active === 'review')
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${isActive ? 'bg-white/[0.12] text-white' : 'text-white/70 hover:bg-white/[0.06] hover:text-white'}`}
                >
                  {isActive && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-[#D4B78E]" />}
                  <item.icon className={`h-[18px] w-[18px] ${isActive ? 'text-[#D4B78E]' : ''}`} />
                  {t[item.label] as string}
                  {pending && item.id !== 'settings' && <Lock className="ml-auto h-3.5 w-3.5 text-white/35" aria-label={t.pendingTitle} />}
                  {item.id === 'assignments' && (data?.stats.toReview ?? 0) > 0 && (
                    <span className="ml-auto rounded-md bg-[#D4B78E] px-1.5 text-[11px] font-black text-[#1A2744]">{data?.stats.toReview}</span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button type="button" onClick={() => void signOut({ callbackUrl: '/register' })} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 transition hover:bg-white/[0.06] hover:text-white">
          <LogOut className="h-[18px] w-[18px]" />{t.logout}
        </button>
      </div>
    </div>
  )

  return (
    <div className={`bj-theme min-h-screen ${dark ? 'bj-dark' : ''}`}>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label={t.close} onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-black/50" />
          <aside className="absolute inset-y-0 left-0 w-72 shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-2.5 border-b border-bj-line bg-bj-surface/90 px-3 py-3 sm:gap-3 backdrop-blur sm:px-6">
          <button type="button" onClick={() => setMenuOpen(true)} className="rounded-xl border border-bj-line p-2 text-bj-ink lg:hidden" aria-label={t.menu}><Menu className="h-5 w-5" /></button>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-bj-muted">{t.teacher}</div>
            <div className="truncate text-sm font-black text-bj-ink">{t[currentLabel] as string}</div>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <RoleSwitcher currentRole="teacher" availableRoles={roles} lang={lang} />
            <div role="group" aria-label={t.language} className="flex items-center gap-0.5 rounded-xl border border-bj-line bg-bj-surface p-1">
              {(['ru', 'kg', 'en'] as const).map(code => (
                <button key={code} type="button" onClick={() => code !== lang && changeLang(code)} aria-pressed={code === lang}
                  className={`min-h-8 rounded-lg px-2 py-1.5 text-xs font-black uppercase transition sm:px-2.5 ${code === lang ? 'bj-active bg-bj-navy text-white shadow-sm' : 'text-bj-ink-2 hover:bg-bj-surface-2 hover:text-bj-ink'}`}>{code}</button>
              ))}
            </div>
            {!pending && <TeacherMessages lang={lang} />}
            <button type="button" onClick={toggleTheme} className="hidden rounded-xl border border-bj-line bg-bj-surface p-2.5 text-bj-ink-2 hover:text-bj-ink sm:block" aria-label={t.theme} title={t.theme}>
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => void fetchData()} className="hidden rounded-xl border border-bj-line bg-bj-surface p-2.5 text-bj-ink-2 hover:text-bj-ink sm:block" aria-label={t.refresh} title={t.refresh}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-bj-brass-soft text-sm font-black text-bj-brass sm:flex" title={data?.teacher.name || session?.user?.email || ''}>{initials}</span>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-3 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:py-8">
          {loadError && <ErrorBox message={loadError} onRetry={() => void fetchData()} retryLabel={t.retry} />}

          {active === 'home' && <div className="mb-6 text-bj-ink"><RoleCards currentRole="teacher" availableRoles={roles} lang={lang} /></div>}
          {pending && active !== 'settings' && (
            <Card className="mx-auto max-w-2xl p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-bj-warn-soft text-bj-warn"><Clock className="h-6 w-6" /></span>
                <div>
                  <h1 className="text-xl font-black text-bj-ink">{t.pendingTitle}</h1>
                  <p className="mt-2 text-sm leading-6 text-bj-ink-2">{t.pendingText}</p>
                  {active !== 'home' && activeLabel && <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-bj-surface-2 px-3 py-2 text-sm font-semibold text-bj-ink-2"><Lock className="h-4 w-4 text-bj-brass" />{t.pendingSection.replace('{section}', activeLabel)}</p>}
                  <Button tone="secondary" icon={RefreshCw} loading={loading} onClick={() => void fetchData()} className="mt-5">{t.checkStatus}</Button>
                </div>
              </div>
            </Card>
          )}

          {needsData && active === 'home' && (data ? <TeacherOverview data={data} lang={lang} onNav={navigate} /> : <Spinner label={t.loading} />)}
          {needsData && active === 'feed' && (data ? <SchoolFeed data={data} lang={lang} /> : <Spinner label={t.loading} />)}
          {needsData && active === 'homeroom' && <TeacherHomeroom lang={lang} />}
          {needsData && active === 'lessons' && <TeacherLessons lang={lang} />}
          {needsData && active === 'classes' && <MyClassesView lang={lang} />}
          {needsData && active === 'journal' && <TeacherGrades lang={lang} />}
          {needsData && active === 'assignments' && <TeacherAssignments lang={lang} />}
          {needsData && active === 'review' && <TeacherAssignments lang={lang} focusReview />}
          {needsData && active === 'schedule' && <TeacherSchedule lang={lang} />}
          {needsData && active === 'regulations' && <TeacherRegulations lang={lang} />}

          {active === 'settings' && (
            <div className="max-w-2xl space-y-4">
              <PageHeader icon={Settings} title={t.settings} />
              <Card className="flex items-center gap-4 p-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-bj-brass-soft text-base font-black text-bj-brass">{initials}</span>
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wide text-bj-muted">{t.account}</div>
                  <div className="truncate font-black text-bj-ink">{data?.teacher.name || session?.user?.name || t.teacher}</div>
                  <div className="truncate text-sm text-bj-ink-2">{session?.user?.email || t.emailMissing}</div>
                </div>
              </Card>
              <Card className="p-5">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-bj-muted">{t.interfaceLanguage}</div>
                <div role="group" aria-label={t.interfaceLanguage} className="flex flex-wrap gap-2">
                  {([['ru', 'Русский'], ['kg', 'Кыргызча'], ['en', 'English']] as const).map(([code, name]) => (
                    <button key={code} type="button" onClick={() => code !== lang && changeLang(code)} aria-pressed={code === lang}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition ${code === lang ? 'bj-active border-transparent bg-bj-navy text-white' : 'border-bj-line bg-bj-surface-2 text-bj-ink-2 hover:text-bj-ink'}`}>{name}</button>
                  ))}
                </div>
              </Card>
              <Card className="p-5">
                <div className="mb-3 text-xs font-bold uppercase tracking-wide text-bj-muted">{t.appearance}</div>
                <div className="inline-flex gap-1 rounded-xl border border-bj-line bg-bj-surface-2 p-1">
                  {[{ v: false, label: t.light, Icon: Sun }, { v: true, label: t.dark, Icon: Moon }].map(o => (
                    <button key={o.label} type="button" onClick={() => { if (dark !== o.v) toggleTheme() }} aria-pressed={dark === o.v}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${dark === o.v ? 'bg-bj-surface text-bj-ink shadow-sm' : 'text-bj-muted'}`}>
                      <o.Icon className="h-4 w-4" />{o.label}
                    </button>
                  ))}
                </div>
              </Card>
              <Button tone="danger" icon={LogOut} onClick={() => void signOut({ callbackUrl: '/register' })}>{t.logout}</Button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
