'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BookOpen, Building2, CalendarDays, GraduationCap, HeartHandshake, Home, Loader2, MapPin, Menu, Newspaper, School, Sparkles, UserRound, X } from 'lucide-react'
import RoleSwitcher from '@/app/components/RoleSwitcher'
import SchoolMap from '@/app/components/SchoolMap'
import { SubjectCard } from '@/app/components/dashboard/SubjectCard'
import { getSubjectConfig, guessSubjectCode, SUBJECT_BY_CODE, SUBJECT_ORDER } from '@/lib/subject-config'

type Locale = 'ru' | 'kg' | 'en'
type Role = 'student' | 'teacher' | 'guest'
type Tab = 'home' | 'school' | 'subjects' | 'news' | 'map'
type Subject = { id: string; code: string; name: unknown; description: unknown }
type Post = { id: string; title: unknown; body: unknown; publishedAt: string | null }

const copy = {
  ru: { guest: 'Гость', home: 'Главная', school: 'О школе', subjects: 'Предметы', news: 'Новости', map: 'Карта школы', welcome: 'Большие знания. Уверенный старт.', welcomeSub: 'В Bilimjolu дети раскрывают способности, учатся мыслить самостоятельно и с интересом открывают новое.', heroTag: 'Частная школа · Бишкек', heroNote: 'Образование с вниманием к каждому', gradeRange: '1–11 классы', homeAboutTitle: 'Наша школа', homeAboutText: 'Bilimjolu — школа, где дети получают качественное образование, развивают самостоятельное мышление и знакомятся с национальными ценностями.', homeExploreTitle: 'Узнайте больше о школе', schoolDescription: 'Мы помогаем ученикам раскрывать способности, уверенно осваивать знания и уважать культуру и традиции Кыргызстана.', schoolApproach: 'Обучение с вниманием к каждому ученику', subjectsIntro: 'Выберите направление и познакомьтесь с программами обучения.', newsIntro: 'Актуальные события и новости школы.', mapIntro: 'Мы находимся в Бишкеке. Будем рады видеть вас в Bilimjolu.', director: 'Директор', directorName: 'Касымбекова Гулай Толобаевна', founded: 'Год основания', address: 'ул. Ауэзова, 23, Бишкек', emptySubjects: 'Информация о предметах пока не опубликована', emptyNews: 'Опубликованных новостей пока нет', loadError: 'Не удалось загрузить информацию', logout: 'Выход' },
  kg: { guest: 'Конок', home: 'Башкы', school: 'Мектеп жөнүндө', subjects: 'Предметтер', news: 'Жаңылыктар', map: 'Мектеп картасы', welcome: 'Билимге ишенимдүү кадам.', welcomeSub: 'Bilimjolu балдардын жөндөмүн ачып, өз алдынча ой жүгүртүүгө жана жаңы нерселерди кызыгуу менен үйрөнүүгө жардам берет.', heroTag: 'Жеке мектеп · Бишкек', heroNote: 'Ар бир окуучуга көңүл буруу менен билим берүү', gradeRange: '1–11-класстар', homeAboutTitle: 'Биздин мектеп', homeAboutText: 'Bilimjolu — балдар сапаттуу билим алып, өз алдынча ой жүгүртүүнү жана улуттук баалуулуктарды үйрөнгөн мектеп.', homeExploreTitle: 'Мектеп жөнүндө көбүрөөк билиңиз', schoolDescription: 'Биз окуучуларга жөндөмдөрүн ачууга, билимди ишенимдүү өздөштүрүүгө жана Кыргызстандын маданиятын урматтоого жардам беребиз.', schoolApproach: 'Ар бир окуучуга көңүл буруу менен окутуу', subjectsIntro: 'Багытты тандап, окуу программалары менен таанышыңыз.', newsIntro: 'Мектептин акыркы жаңылыктары жана окуялары.', mapIntro: 'Биз Бишкек шаарында жайгашканбыз. Bilimjolu мектебинде күтөбүз.', director: 'Директор', directorName: 'Касымбекова Гулай', founded: 'Негизделген жылы', address: 'Ауэзов көчөсү, 23, Бишкек', emptySubjects: 'Предметтер жөнүндө маалымат азырынча жок', emptyNews: 'Жарыяланган жаңылыктар азырынча жок', loadError: 'Маалыматты жүктөө мүмкүн болгон жок', logout: 'Чыгуу' },
  en: { guest: 'Guest', home: 'Home', school: 'About the school', subjects: 'Subjects', news: 'News', map: 'School map', welcome: 'A bright future starts with learning.', welcomeSub: 'At Bilimjolu, students discover their strengths, think independently, and stay curious about the world.', heroTag: 'Private school · Bishkek', heroNote: 'Learning with care for every student', gradeRange: 'Grades 1–11', homeAboutTitle: 'Our school', homeAboutText: 'Bilimjolu is a school where students receive a strong education, develop independent thinking, and learn about national values.', homeExploreTitle: 'Explore Bilimjolu', schoolDescription: 'We help students develop their strengths, build knowledge with confidence, and value the culture and traditions of Kyrgyzstan.', schoolApproach: 'Learning with attention to every student', subjectsIntro: 'Explore our learning areas and discover the subjects we offer.', newsIntro: 'Updates and stories from the Bilimjolu community.', mapIntro: 'Find us in Bishkek. We look forward to welcoming you to Bilimjolu.', director: 'Director', directorName: 'Gulay Kasymbekova', founded: 'Founded', address: '23 Auezov Street, Bishkek', emptySubjects: 'Subject information is not available yet', emptyNews: 'There are no published news yet', loadError: 'Unable to load information', logout: 'Sign out' },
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
  const subjectsGridRef = useRef<HTMLDivElement>(null)
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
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

  useEffect(() => {
    if (active !== 'subjects' || selectedSubject) return
    const cards = subjectsGridRef.current?.querySelectorAll<HTMLElement>('.sc-card')
    if (!cards) return
    const timers = Array.from(cards, (card, index) => {
      card.style.opacity = '0'
      card.style.transform = 'translateY(32px) scale(0.96)'
      card.style.transition = 'opacity 0.5s cubic-bezier(0.16,1,0.3,1), transform 0.5s cubic-bezier(0.16,1,0.3,1)'
      return window.setTimeout(() => {
        card.style.opacity = '1'
        card.style.transform = 'translateY(0) scale(1)'
      }, 60 + index * 65)
    })
    return () => timers.forEach(window.clearTimeout)
  }, [active, selectedSubject, subjects.length])

  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-[0_8px_28px_rgba(15,35,75,0.07)] backdrop-blur-xl">
      <div aria-hidden="true" className="h-1 bg-gradient-to-r from-blue-700 via-cyan-500 to-blue-400" />
      <div className="mx-auto flex min-h-[76px] w-full max-w-[1480px] items-center gap-3 px-4 sm:px-6 lg:gap-6">
        <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 lg:hidden" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen}>{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        <button onClick={() => selectTab('home')} className="group flex shrink-0 items-center gap-3 rounded-2xl text-left" aria-label="Bilimjolu — главная">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 text-blue-700 ring-1 ring-blue-100 transition group-hover:scale-105"><GraduationCap className="h-6 w-6" /></span>
          <span><span className="block text-[17px] font-black leading-tight tracking-tight text-slate-950">Bilimjolu</span><span className="hidden text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 sm:block">{lang === 'en' ? 'Private school · Bishkek' : lang === 'kg' ? 'Жеке мектеп · Бишкек' : 'Частная школа · Бишкек'}</span></span>
        </button>
        <nav aria-label="Основная навигация" className="ml-2 hidden items-center gap-1 lg:flex">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} aria-current={active === id ? 'page' : undefined} className={`group relative flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all duration-200 ${active === id ? 'bg-slate-950 text-white shadow-[0_6px_18px_rgba(15,23,42,0.2)]' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-800'}`}><Icon className={`h-[17px] w-[17px] ${active === id ? 'text-cyan-200' : 'text-slate-500 group-hover:text-blue-700'}`} />{label}</button>)}</nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3"><RoleSwitcher currentRole={currentRole} availableRoles={availableRoles} lang={lang} /><span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3 py-2 text-xs font-bold text-blue-800 sm:px-3.5 sm:text-sm"><UserRound className="h-4 w-4" /><span>{t.guest}</span></span></div>
      </div>
    </header>
    {menuOpen && <nav aria-label="Мобильная навигация" className="fixed inset-x-0 top-[81px] z-20 grid gap-1 border-b border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-xl lg:hidden">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { selectTab(id); setMenuOpen(false) }} aria-current={active === id ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left font-bold transition ${active === id ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-blue-50'}`}><Icon className="h-5 w-5" />{label}<ArrowRight className="ml-auto h-4 w-4 opacity-50" /></button>)}</nav>}
    <main className="mx-auto max-w-[1360px] space-y-7 px-4 py-6 sm:px-6 sm:py-9">
      <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }} className="space-y-6">
      {active === 'home' && <>
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#101b35] text-white shadow-[0_28px_80px_rgba(15,32,67,0.2)]">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_18%,rgba(85,160,255,0.34),transparent_36%),radial-gradient(ellipse_at_10%_100%,rgba(27,92,176,0.55),transparent_45%)]" />
          <div aria-hidden="true" className="absolute -right-24 -top-44 -z-10 h-[34rem] w-[34rem] rounded-full border-[54px] border-white/[0.045]" />
          <div aria-hidden="true" className="absolute -bottom-48 right-[34%] -z-10 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="grid min-h-[500px] items-center gap-8 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.1fr,0.9fr] lg:px-14 lg:py-14">
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-xs font-bold tracking-wide text-blue-100 shadow-lg shadow-slate-950/10"><School className="h-4 w-4 text-cyan-200" />{t.heroTag}</div>
              <h1 className="max-w-3xl text-[2.6rem] font-black leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-[3.65rem]">{t.welcome}</h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-blue-100/85 sm:text-lg sm:leading-8">{t.welcomeSub}</p>
              <div className="mt-8 flex flex-wrap gap-3">{nav.slice(1, 4).map(({ id, label, icon: Icon }, index) => <button key={id} onClick={() => selectTab(id)} className={`group inline-flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-bold shadow-lg transition duration-200 hover:-translate-y-0.5 ${index === 0 ? 'bg-white text-slate-950 hover:bg-blue-50' : 'border border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.15]'}`}><Icon className={`h-4 w-4 ${index === 0 ? 'text-blue-700' : 'text-cyan-200'}`} />{label}<ArrowRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5" /></button>)}</div>
              <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-blue-100/75"><MapPin className="h-4 w-4 text-cyan-200" />{t.address}</div>
            </div>
            <div className="relative mx-auto w-full max-w-[440px] py-3 sm:py-5">
              <div aria-hidden="true" className="absolute inset-4 rounded-[2.5rem] bg-blue-400/20 blur-3xl" />
              <motion.div initial={{ opacity: 0, y: 18, rotate: 1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} className="relative rounded-[2rem] border border-white/20 bg-gradient-to-br from-white/[0.17] to-white/[0.06] p-5 shadow-2xl shadow-slate-950/20 backdrop-blur-md sm:p-7">
                <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-100"><Sparkles className="h-4 w-4 text-cyan-200" />Bilimjolu</span><span className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-semibold text-blue-100">Bishkek</span></div>
                <div className="relative my-6 flex min-h-[210px] items-center justify-center overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#13284b]/70 sm:min-h-[235px]">
                  <div aria-hidden="true" className="absolute h-44 w-44 rounded-full border border-cyan-100/20 sm:h-52 sm:w-52" />
                  <div aria-hidden="true" className="absolute h-32 w-32 rounded-full border border-cyan-100/20 sm:h-40 sm:w-40" />
                  <div aria-hidden="true" className="absolute h-24 w-24 rounded-full bg-cyan-300/10 blur-xl" />
                  <div className="relative flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-white to-blue-100 text-blue-800 shadow-[0_18px_55px_rgba(0,0,0,0.25)] sm:h-32 sm:w-32"><Building2 className="h-14 w-14 sm:h-16 sm:w-16" strokeWidth={1.6} /><span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-xl border border-white/60 bg-cyan-300 text-blue-950 shadow-lg"><Sparkles className="h-4 w-4" /></span></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4"><div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-200/15 text-cyan-100"><CalendarDays className="h-4 w-4" /></div><p className="text-xs font-semibold text-blue-100/75">{t.founded}</p><p className="mt-0.5 text-xl font-black">2010</p></div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4"><div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-200/15 text-blue-100"><BookOpen className="h-4 w-4" /></div><p className="text-xs font-semibold text-blue-100/75">{t.heroNote}</p><p className="mt-0.5 text-lg font-black">{t.gradeRange}</p></div>
                </div>
              </motion.div>
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="absolute -left-3 top-[42%] hidden items-center gap-2 rounded-2xl border border-white/20 bg-[#19345e]/95 px-4 py-3 text-sm font-bold text-white shadow-xl backdrop-blur sm:flex"><HeartHandshake className="h-5 w-5 text-cyan-200" />{t.schoolApproach}</motion.div>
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
        {loading ? <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div> : loadError ? <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{loadError}</p> : selectedSubject ? (() => {
          const name = localized(selectedSubject.name, lang) || getSubjectConfig(selectedSubject.code).names[lang]
          const config = getSubjectConfig(SUBJECT_BY_CODE[selectedSubject.code] ? selectedSubject.code : guessSubjectCode(name))
          const Icon = config.icon
          return <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative overflow-hidden p-6 text-white sm:p-9" style={{ background: config.cardGradient }}>
              <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/10" />
              <div className="relative">
                <button type="button" onClick={() => setSelectedSubject(null)} className="mb-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"><ArrowLeft className="h-4 w-4" />{lang === 'kg' ? 'Предметтерге кайтуу' : lang === 'en' ? 'Back to subjects' : 'Назад к предметам'}</button>
                <div className="flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15"><Icon className="h-8 w-8" /></span><div><p className="text-sm font-semibold text-white/70">Bilimjolu · {t.subjects}</p><h2 className="mt-1 text-2xl font-black sm:text-3xl">{name}</h2></div></div>
                <p className="mt-5 max-w-2xl text-base leading-7 text-white/85">{localized(selectedSubject.description, lang) || config.tagline[lang]}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-6 sm:p-8"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><BookOpen className="h-5 w-5" /></span><div><h3 className="font-bold text-slate-900">{lang === 'kg' ? 'Окуу багыты' : lang === 'en' ? 'About this subject' : 'О предмете'}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{localized(selectedSubject.description, lang) || config.tagline[lang]}</p></div></div>
          </section>
        })() : (() => {
          const ordered = [...subjects].sort((a, b) => {
            const aCode = SUBJECT_BY_CODE[a.code] ? a.code : guessSubjectCode(localized(a.name, lang))
            const bCode = SUBJECT_BY_CODE[b.code] ? b.code : guessSubjectCode(localized(b.name, lang))
            const aIndex = SUBJECT_ORDER.indexOf(aCode)
            const bIndex = SUBJECT_ORDER.indexOf(bCode)
            if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex
            if (aIndex !== -1) return -1
            if (bIndex !== -1) return 1
            return localized(a.name, lang).localeCompare(localized(b.name, lang))
          })
          const items = ordered.length ? ordered : SUBJECT_ORDER.map(code => ({ id: code, code, name: getSubjectConfig(code).names[lang], description: '' }))
          return <>
            <div className="mb-5 flex items-center justify-between gap-4"><div><h2 className="text-xl font-black text-slate-900">{lang === 'kg' ? 'Предметтер' : lang === 'en' ? 'Subjects' : 'Предметы'}</h2><p className="mt-0.5 text-sm text-slate-400">{lang === 'kg' ? 'Предмет тууралуу маалыматты ачуу үчүн басыңыз' : lang === 'en' ? 'Select a subject to view its information' : 'Нажмите на предмет, чтобы открыть информацию о нём'}</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">{items.length}</span></div>
            <div ref={subjectsGridRef} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{items.map((item, index) => {
              const name = localized(item.name, lang)
              const code = SUBJECT_BY_CODE[item.code] ? item.code : guessSubjectCode(name)
              const config = getSubjectConfig(code)
              return <div key={item.id} className="subjects-card-wrapper h-full" style={{ animationDelay: `${index * 55}ms` }}>
                <SubjectCard config={config} href="#subject" locale={lang} animationDelay={index * 55} onOpen={() => setSelectedSubject(item)} />
              </div>
            })}</div>
          </>
        })()}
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
