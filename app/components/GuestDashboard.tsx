'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, Building2, CalendarDays, GraduationCap, Home, Loader2, MapPin, Menu, Newspaper, X } from 'lucide-react'
import RoleSwitcher from '@/app/components/RoleSwitcher'
import SchoolMap from '@/app/components/SchoolMap'

type Locale = 'ru' | 'kg' | 'en'
type Role = 'student' | 'teacher' | 'guest'
type Tab = 'home' | 'school' | 'subjects' | 'news' | 'map'
type Subject = { id: string; code: string; name: unknown; description: unknown }
type Post = { id: string; title: unknown; body: unknown; publishedAt: string | null }

const copy = {
  ru: { guest: 'Гость', home: 'Главная', school: 'О школе', subjects: 'Предметы', news: 'Новости', map: 'Карта школы', welcome: 'Добро пожаловать в Bilimjolu', welcomeSub: 'Познакомьтесь со школой и образовательными программами', homeAboutTitle: 'Наша школа', homeAboutText: 'Bilimjolu — школа, где дети получают качественное образование, развивают самостоятельное мышление и знакомятся с национальными ценностями.', homeExploreTitle: 'Узнайте больше о школе', director: 'Директор', directorName: 'Касымбекова Гулай Толобаевна', founded: 'Год основания', address: 'ул. Ауэзова, 23, Бишкек', emptySubjects: 'Информация о предметах пока не опубликована', emptyNews: 'Опубликованных новостей пока нет', loadError: 'Не удалось загрузить информацию', logout: 'Выход' },
  kg: { guest: 'Конок', home: 'Башкы', school: 'Мектеп жөнүндө', subjects: 'Предметтер', news: 'Жаңылыктар', map: 'Мектеп картасы', welcome: 'Bilimjolu мектебине кош келиңиз', welcomeSub: 'Мектеп жана билим берүү программалары менен таанышыңыз', homeAboutTitle: 'Биздин мектеп', homeAboutText: 'Bilimjolu — балдар сапаттуу билим алып, өз алдынча ой жүгүртүүнү жана улуттук баалуулуктарды үйрөнгөн мектеп.', homeExploreTitle: 'Мектеп жөнүндө көбүрөөк билиңиз', director: 'Директор', directorName: 'Касымбекова Гулай Толобаевна', founded: 'Негизделген жылы', address: 'Ауэзов көчөсү, 23, Бишкек', emptySubjects: 'Предметтер жөнүндө маалымат азырынча жок', emptyNews: 'Жарыяланган жаңылыктар азырынча жок', loadError: 'Маалыматты жүктөө мүмкүн болгон жок', logout: 'Чыгуу' },
  en: { guest: 'Guest', home: 'Home', school: 'About the school', subjects: 'Subjects', news: 'News', map: 'School map', welcome: 'Welcome to Bilimjolu', welcomeSub: 'Learn about our school and educational programs', homeAboutTitle: 'Our school', homeAboutText: 'Bilimjolu is a school where students receive a strong education, develop independent thinking, and learn about national values.', homeExploreTitle: 'Explore Bilimjolu', director: 'Director', directorName: 'Gulay Kasymbekova', founded: 'Founded', address: '23 Auezov Street, Bishkek', emptySubjects: 'Subject information is not available yet', emptyNews: 'There are no published news yet', loadError: 'Unable to load information', logout: 'Sign out' },
}

function localized(value: unknown, lang: Locale): string {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    const values = value as Record<string, unknown>
    const selected = values[lang] ?? values.ru ?? values.kg ?? values.en
    return typeof selected === 'string' ? selected : ''
  }
  return ''
}

export default function GuestDashboard({ lang, availableRoles = ['guest'], currentRole = 'guest' }: { lang: Locale; availableRoles?: Role[]; currentRole?: Role }) {
  const t = copy[lang] ?? copy.ru
  const [active, setActive] = useState<Tab>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [news, setNews] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const nav: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.home, icon: Home }, { id: 'school', label: t.school, icon: Building2 },
    { id: 'subjects', label: t.subjects, icon: BookOpen }, { id: 'news', label: t.news, icon: Newspaper }, { id: 'map', label: t.map, icon: MapPin },
  ]

  function selectTab(tab: Tab) {
    setLoadError('')
    setLoading(tab !== active && (tab === 'subjects' || tab === 'news'))
    setActive(tab)
  }

  useEffect(() => {
    if (active !== 'subjects' && active !== 'news') return
    let cancelled = false
    const url = active === 'subjects' ? '/api/subjects' : '/api/cms?type=news&limit=20'
    fetch(url, { cache: 'no-store' }).then(async response => {
      const result = await response.json()
      if (!response.ok) throw new Error(t.loadError)
      if (cancelled) return
      if (active === 'subjects') setSubjects(result.subjects ?? [])
      else setNews(result.posts ?? [])
    }).catch(() => { if (!cancelled) setLoadError(t.loadError) }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [active, t.loadError])

  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
      <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setMenuOpen(value => !value)} aria-label="Меню">{menuOpen ? <X /> : <Menu />}</button>
      <div className="flex items-center gap-2"><GraduationCap className="h-7 w-7 text-slate-700" /><span className="font-black">Bilimjolu</span></div>
      <nav className="hidden items-center gap-1 lg:flex">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${active === id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}><Icon className="h-4 w-4" />{label}</button>)}</nav>
      <div className="ml-auto flex items-center gap-3"><RoleSwitcher currentRole={currentRole} availableRoles={availableRoles} lang={lang} /><span className="hidden text-sm font-semibold text-slate-600 sm:inline">{t.guest}</span></div>
    </header>
    {menuOpen && <nav className="fixed inset-x-0 top-[57px] z-20 grid gap-1 border-b border-slate-200 bg-white p-3 shadow-lg lg:hidden">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { selectTab(id); setMenuOpen(false) }} className="flex items-center gap-3 rounded-lg px-3 py-3 text-left font-semibold hover:bg-slate-100"><Icon className="h-5 w-5" />{label}</button>)}</nav>}
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {active === 'home' && <>
        <section className="rounded-3xl bg-gradient-to-br from-slate-800 to-slate-950 p-8 text-white sm:p-12">
          <GraduationCap className="mb-5 h-10 w-10 text-slate-300" />
          <h1 className="text-3xl font-black sm:text-4xl">{t.welcome}</h1>
          <p className="mt-3 max-w-2xl text-slate-300">{t.welcomeSub}</p>
          <div className="mt-8 flex flex-wrap gap-3">{nav.slice(1, 4).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-bold hover:bg-white/20"><Icon className="h-4 w-4" />{label}<ArrowRight className="h-4 w-4" /></button>)}</div>
        </section>
        <section className="grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700"><Building2 className="h-6 w-6" /></div>
            <h2 className="text-xl font-black">{t.homeAboutTitle}</h2>
            <p className="mt-3 leading-7 text-slate-600">{t.homeAboutText}</p>
            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t.director}</p><p className="mt-1 font-semibold text-slate-800">{t.directorName}</p></div>
              <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t.founded}</p><p className="mt-1 font-semibold text-slate-800">2010</p></div></div>
            </div>
          </article>
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-black">{t.homeExploreTitle}</h2>
            <div className="mt-5 space-y-3">{nav.slice(2).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 px-4 py-4 text-left font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100"><Icon className="h-5 w-5" /></span><span className="flex-1">{label}</span><ArrowRight className="h-4 w-4 text-slate-400" /></button>)}</div>
            <div className="mt-5 flex items-start gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><span>{t.address}</span></div>
          </article>
        </section>
      </>}
      {active === 'school' && <section className="grid gap-4 sm:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6"><Building2 className="mb-4 h-7 w-7 text-slate-700" /><h1 className="text-2xl font-black">{t.school}</h1><p className="mt-3 leading-7 text-slate-600">Bilimjolu — современная школа, где ученики получают качественное образование и развивают самостоятельное мышление.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-6"><GraduationCap className="mb-4 h-7 w-7 text-slate-700" /><h2 className="font-bold">{t.director}</h2><p className="mt-1 text-slate-600">{t.directorName}</p><h2 className="mt-6 font-bold">{t.founded}</h2><p className="mt-1 text-slate-600">2010</p><div className="mt-6 flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4" />{t.address}</div></article></section>}
      {active === 'subjects' && <section><h1 className="mb-5 text-2xl font-black">{t.subjects}</h1>{loading ? <Loader2 className="h-6 w-6 animate-spin" /> : loadError ? <p role="alert">{loadError}</p> : subjects.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{subjects.map(item => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><BookOpen className="mb-3 h-6 w-6 text-slate-700" /><h2 className="font-bold">{localized(item.name, lang)}</h2><p className="mt-2 text-sm text-slate-600">{localized(item.description, lang)}</p></article>)}</div> : <p className="text-slate-600">{t.emptySubjects}</p>}</section>}
      {active === 'news' && <section><h1 className="mb-5 text-2xl font-black">{t.news}</h1>{loading ? <Loader2 className="h-6 w-6 animate-spin" /> : loadError ? <p role="alert">{loadError}</p> : news.length ? <div className="space-y-4">{news.map(post => <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">{localized(post.title, lang)}</h2><p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{localized(post.body, lang)}</p></article>)}</div> : <p className="text-slate-600">{t.emptyNews}</p>}</section>}
      {active === 'map' && <section><h1 className="mb-5 text-2xl font-black">{t.map}</h1><div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><SchoolMap locale={lang} /></div></section>}
    </main>
  </div>
}
