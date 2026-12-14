'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Building2, CalendarDays, GraduationCap, Home, Loader2, MapPin, Menu, Newspaper, School, X } from 'lucide-react'
import RoleSwitcher from '@/app/components/RoleSwitcher'
import SchoolMap from '@/app/components/SchoolMap'
import { MiniScene } from '@/app/components/dashboard/SubjectCard'
import { getSubjectConfig, guessSubjectCode, SUBJECT_BY_CODE } from '@/lib/subject-config'

type Locale = 'ru' | 'kg' | 'en'
type Role = 'student' | 'teacher' | 'guest'
type Tab = 'home' | 'school' | 'subjects' | 'news' | 'map'
type Subject = { id: string; code: string; name: unknown; description: unknown }
type Post = { id: string; title: unknown; body: unknown; publishedAt: string | null }

const copy = {
  ru: { guest: 'Гость', home: 'Главная', school: 'О школе', subjects: 'Предметы', news: 'Новости', map: 'Карта школы', welcome: 'Добро пожаловать в Bilimjolu', welcomeSub: 'Познакомьтесь со школой и образовательными программами', homeAboutTitle: 'Наша школа', homeAboutText: 'Bilimjolu — школа, где дети получают качественное образование, развивают самостоятельное мышление и знакомятся с национальными ценностями.', homeExploreTitle: 'Узнайте больше о школе', schoolDescription: 'Мы помогаем ученикам раскрывать способности, уверенно осваивать знания и уважать культуру и традиции Кыргызстана.', schoolApproach: 'Обучение с вниманием к каждому ученику', subjectsIntro: 'Выберите направление и познакомьтесь с программами обучения.', newsIntro: 'Актуальные события и новости школы.', mapIntro: 'Мы находимся в Бишкеке. Будем рады видеть вас в Bilimjolu.', director: 'Директор', directorName: 'Касымбекова Гулай Толобаевна', founded: 'Год основания', address: 'ул. Ауэзова, 23, Бишкек', emptySubjects: 'Информация о предметах пока не опубликована', emptyNews: 'Опубликованных новостей пока нет', loadError: 'Не удалось загрузить информацию', logout: 'Выход' },
  kg: { guest: 'Конок', home: 'Башкы', school: 'Мектеп жөнүндө', subjects: 'Предметтер', news: 'Жаңылыктар', map: 'Мектеп картасы', welcome: 'Bilimjolu мектебине кош келиңиз', welcomeSub: 'Мектеп жана билим берүү программалары менен таанышыңыз', homeAboutTitle: 'Биздин мектеп', homeAboutText: 'Bilimjolu — балдар сапаттуу билим алып, өз алдынча ой жүгүртүүнү жана улуттук баалуулуктарды үйрөнгөн мектеп.', homeExploreTitle: 'Мектеп жөнүндө көбүрөөк билиңиз', schoolDescription: 'Биз окуучуларга жөндөмдөрүн ачууга, билимди ишенимдүү өздөштүрүүгө жана Кыргызстандын маданиятын урматтоого жардам беребиз.', schoolApproach: 'Ар бир окуучуга көңүл буруу менен окутуу', subjectsIntro: 'Багытты тандап, окуу программалары менен таанышыңыз.', newsIntro: 'Мектептин акыркы жаңылыктары жана окуялары.', mapIntro: 'Биз Бишкек шаарында жайгашканбыз. Bilimjolu мектебинде күтөбүз.', director: 'Директор', directorName: 'Касымбекова Гулай Толобаевна', founded: 'Негизделген жылы', address: 'Ауэзов көчөсү, 23, Бишкек', emptySubjects: 'Предметтер жөнүндө маалымат азырынча жок', emptyNews: 'Жарыяланган жаңылыктар азырынча жок', loadError: 'Маалыматты жүктөө мүмкүн болгон жок', logout: 'Чыгуу' },
  en: { guest: 'Guest', home: 'Home', school: 'About the school', subjects: 'Subjects', news: 'News', map: 'School map', welcome: 'Welcome to Bilimjolu', welcomeSub: 'Learn about our school and educational programs', homeAboutTitle: 'Our school', homeAboutText: 'Bilimjolu is a school where students receive a strong education, develop independent thinking, and learn about national values.', homeExploreTitle: 'Explore Bilimjolu', schoolDescription: 'We help students develop their strengths, build knowledge with confidence, and value the culture and traditions of Kyrgyzstan.', schoolApproach: 'Learning with attention to every student', subjectsIntro: 'Explore our learning areas and discover the subjects we offer.', newsIntro: 'Updates and stories from the Bilimjolu community.', mapIntro: 'Find us in Bishkek. We look forward to welcoming you to Bilimjolu.', director: 'Director', directorName: 'Gulay Kasymbekova', founded: 'Founded', address: '23 Auezov Street, Bishkek', emptySubjects: 'Subject information is not available yet', emptyNews: 'There are no published news yet', loadError: 'Unable to load information', logout: 'Sign out' },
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
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:px-6">
      <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMenuOpen(value => !value)} aria-label="Меню">{menuOpen ? <X /> : <Menu />}</button>
      <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50"><GraduationCap className="h-6 w-6 text-blue-700" /></span><span className="font-black tracking-tight text-slate-900">Bilimjolu</span></div>
      <nav className="hidden items-center gap-1 lg:flex">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${active === id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}><Icon className="h-4 w-4" />{label}</button>)}</nav>
      <div className="ml-auto flex items-center gap-3"><RoleSwitcher currentRole={currentRole} availableRoles={availableRoles} lang={lang} /><span className="hidden text-sm font-semibold text-slate-600 sm:inline">{t.guest}</span></div>
    </header>
    {menuOpen && <nav className="fixed inset-x-0 top-[57px] z-20 grid gap-1 border-b border-slate-200 bg-white p-3 shadow-lg lg:hidden">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { selectTab(id); setMenuOpen(false) }} className="flex items-center gap-3 rounded-lg px-3 py-3 text-left font-semibold hover:bg-slate-100"><Icon className="h-5 w-5" />{label}</button>)}</nav>}
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6 sm:py-9">
      <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }} className="space-y-6">
      {active === 'home' && <>
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#111c38] via-[#183665] to-[#2563a6] p-7 text-white shadow-xl shadow-blue-950/10 sm:p-10 lg:p-12">
          <div aria-hidden="true" className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full border-[48px] border-white/[0.06]" />
          <div aria-hidden="true" className="absolute -bottom-40 right-[28%] -z-10 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.35fr,0.65fr]">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide text-blue-100"><School className="h-4 w-4" />Bilimjolu · Bishkek</div>
              <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">{t.welcome}</h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-blue-100/90 sm:text-lg">{t.welcomeSub}</p>
              <div className="mt-7 flex flex-wrap gap-3">{nav.slice(1, 4).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50"><Icon className="h-4 w-4 text-blue-700" />{label}<ArrowRight className="h-4 w-4 text-slate-400" /></button>)}</div>
            </div>
            <div className="hidden lg:block">
              <div className="ml-auto max-w-xs rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-sm">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-blue-800 shadow-lg"><GraduationCap className="h-9 w-9" /></div>
                <p className="text-sm font-semibold text-blue-100">{t.founded}</p><p className="mt-1 text-3xl font-black">2010</p>
                <div className="my-5 h-px bg-white/15" />
                <div className="flex items-start gap-2 text-sm leading-6 text-blue-50"><MapPin className="mt-1 h-4 w-4 shrink-0 text-cyan-200" />{t.address}</div>
              </div>
            </div>
          </div>
        </section>
        <section className="grid gap-5 md:grid-cols-[1.1fr,0.9fr]">
          <article className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Building2 className="h-6 w-6" /></div>
            <h2 className="text-xl font-black tracking-tight text-slate-900">{t.homeAboutTitle}</h2>
            <p className="mt-3 leading-7 text-slate-600">{t.homeAboutText}</p>
            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t.director}</p><p className="mt-1 font-semibold text-slate-800">{t.directorName}</p></div>
              <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" /><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t.founded}</p><p className="mt-1 font-semibold text-slate-800">2010</p></div></div>
            </div>
          </article>
          <article className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-black tracking-tight text-slate-900">{t.homeExploreTitle}</h2>
            <div className="mt-5 space-y-3">{nav.slice(2).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 px-4 py-4 text-left font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100"><Icon className="h-5 w-5" /></span><span className="flex-1">{label}</span><ArrowRight className="h-4 w-4 text-slate-400" /></button>)}</div>
            <div className="mt-5 flex items-start gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><span>{t.address}</span></div>
          </article>
        </section>
      </>}
      {active === 'school' && <section className="space-y-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#14213d] to-[#245b91] p-7 text-white shadow-lg sm:p-10">
          <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/[0.07]" />
          <div className="relative max-w-3xl"><div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><Building2 className="h-6 w-6" /></div><h1 className="text-3xl font-black tracking-tight sm:text-4xl">{t.school}</h1><p className="mt-4 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg">{t.schoolDescription}</p></div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <motion.article whileHover={{ y: -4 }} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><GraduationCap className="h-6 w-6" /></div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.director}</p><h2 className="mt-2 text-lg font-black text-slate-900">{t.directorName}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{t.schoolApproach}</p></motion.article>
          <motion.article whileHover={{ y: -4 }} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700"><BookOpen className="h-6 w-6" /></div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.subjects}</p><h2 className="mt-2 text-lg font-black text-slate-900">{t.homeExploreTitle}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{t.subjectsIntro}</p><button onClick={() => selectTab('subjects')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900">{t.subjects}<ArrowRight className="h-4 w-4" /></button></motion.article>
          <motion.article whileHover={{ y: -4 }} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700"><MapPin className="h-6 w-6" /></div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.founded}</p><h2 className="mt-2 text-lg font-black text-slate-900">2010</h2><p className="mt-3 text-sm leading-6 text-slate-600">{t.address}</p><button onClick={() => selectTab('map')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900">{t.map}<ArrowRight className="h-4 w-4" /></button></motion.article>
        </div>
      </section>}
      {active === 'subjects' && <section className="page-enter">
        <div className="mb-6"><p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Bilimjolu</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">{t.subjects}</h1><p className="mt-2 text-slate-600">{t.subjectsIntro}</p></div>
        {loading ? <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div> : loadError ? <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{loadError}</p> : subjects.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{subjects.map((item, index) => {
          const name = localized(item.name, lang)
          const config = getSubjectConfig(SUBJECT_BY_CODE[item.code] ? item.code : guessSubjectCode(name))
          const Icon = config.icon
          return <div key={item.id} className="subjects-card-wrapper h-full" style={{ animationDelay: `${index * 55}ms` }}>
            <article className="subjects-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-md" style={{ boxShadow: `0 4px 24px ${config.colors.bgGlow}` }}>
              <div className="relative h-32 overflow-hidden" style={{ background: `linear-gradient(135deg,${config.colors.bg} 0%,white 100%)` }}>
                <MiniScene code={config.code} c={config.colors} />
                <div className="absolute inset-x-0 bottom-0 h-9 bg-gradient-to-b from-transparent to-white" />
                <div className="absolute left-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-xl shadow-lg" style={{ background: config.gradientRaw }}><Icon className="h-6 w-6 text-white" /></div>
              </div>
              <div className="flex flex-1 flex-col px-4 pb-4 pt-1 sm:px-5 sm:pb-5">
                <h2 className="mt-1 text-sm font-black leading-snug sm:text-[15px]" style={{ color: config.colors.primary }}>{name || config.names[lang]}</h2>
                <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-relaxed text-slate-500">{localized(item.description, lang) || config.tagline[lang]}</p>
                <div className="mt-3 flex items-center gap-2 border-t pt-3 text-xs font-bold" style={{ borderColor: `${config.colors.primary}22`, color: config.colors.primary }}><BookOpen className="h-3.5 w-3.5" />{lang === 'kg' ? 'Предмет' : lang === 'en' ? 'School subject' : 'Школьный предмет'}</div>
              </div>
              <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ boxShadow: `inset 0 0 0 2px ${config.colors.primary}55` }} />
            </article>
          </div>
        })}</div> : <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-600">{t.emptySubjects}</p>}
      </section>}
      {active === 'news' && <section>
        <div className="mb-6 flex items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Bilimjolu</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">{t.news}</h1><p className="mt-2 text-slate-600">{t.newsIntro}</p></div><span className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 sm:flex"><Newspaper className="h-6 w-6" /></span></div>
        {loading ? <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div> : loadError ? <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{loadError}</p> : news.length ? <div className="grid gap-4 md:grid-cols-2">{news.map((post, index) => <motion.article key={post.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.05, 0.3) }} whileHover={{ y: -3 }} className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"><div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-blue-500 to-cyan-400" /><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700"><Newspaper className="h-4 w-4" />{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString(lang === 'kg' ? 'ky-KG' : lang === 'en' ? 'en-US' : 'ru-RU') : 'Bilimjolu'}</div><h2 className="mt-4 text-lg font-black leading-snug text-slate-900">{localized(post.title, lang)}</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{localized(post.body, lang)}</p></motion.article>)}</div> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><Newspaper className="mx-auto h-9 w-9 text-slate-400" /><p className="mt-3 font-semibold text-slate-600">{t.emptyNews}</p></div>}
      </section>}
      {active === 'map' && <section>
        <div className="mb-6"><p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Bilimjolu</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">{t.map}</h1><p className="mt-2 text-slate-600">{t.mapIntro}</p></div>
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><MapPin className="h-5 w-5" /></span><div><p className="font-bold text-slate-900">Bilimjolu</p><p className="text-sm text-slate-500">{t.address}</p></div></div><SchoolMap locale={lang} /></div>
      </section>}
      </motion.div>
    </main>
  </div>
}
