'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { motion } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, BookOpen, Building2, CalendarDays, Clock, GraduationCap, HeartHandshake, Home,
  Loader2, LogOut, MapPin, Menu, Moon, Newspaper, School, Sun, UserRound, UsersRound, X,
} from 'lucide-react'
import RoleSwitcher from '@/app/components/RoleSwitcher'
import SchoolMap from '@/app/components/SchoolMap'
import { SubjectCard } from '@/app/components/dashboard/SubjectCard'
import { getSubjectConfig, guessSubjectCode, SUBJECT_BY_CODE, SUBJECT_ORDER } from '@/lib/subject-config'

type Locale = 'ru' | 'kg' | 'en'
type Role = 'student' | 'teacher' | 'guest'
type Tab = 'home' | 'school' | 'subjects' | 'news' | 'map'
type Subject = { id: string; code: string; name: unknown; description: unknown }
type Post = { id: string; title: unknown; body: unknown; publishedAt: string | null }

const THEME_KEY = 'bilimjolu-theme'

const copy = {
  ru: { guest: 'Гость', home: 'Главная', school: 'О школе', subjects: 'Предметы', news: 'Новости', map: 'Карта школы', welcome: 'Большие знания. Уверенный старт.', welcomeSub: 'В Bilimjolu дети раскрывают способности, учатся мыслить самостоятельно и с интересом открывают новое.', heroTag: 'Частная школа · Бишкек', heroNote: 'Образование с вниманием к каждому', gradeRange: '1–11 классы', homeAboutTitle: 'Наша школа', homeAboutText: 'Bilimjolu — школа, где дети получают качественное образование, развивают самостоятельное мышление и знакомятся с национальными ценностями.', homeExploreTitle: 'Узнайте больше о школе', schoolDescription: 'Мы помогаем ученикам раскрывать способности, уверенно осваивать знания и уважать культуру и традиции Кыргызстана.', schoolApproach: 'Обучение с вниманием к каждому ученику', subjectsIntro: 'Выберите направление и познакомьтесь с программами обучения.', newsIntro: 'Актуальные события и новости школы.', mapIntro: 'Мы находимся в Бишкеке. Будем рады видеть вас в Bilimjolu.', director: 'Директор', directorName: 'Касымбекова Гулай Толобаевна', founded: 'Год основания', address: 'ул. Ауэзова, 23, Бишкек', emptyNews: 'Опубликованных новостей пока нет', loadError: 'Не удалось загрузить информацию', logout: 'Выйти', theme: 'Тема', menu: 'Меню', close: 'Закрыть', back: 'Назад к предметам', aboutSubject: 'О предмете', subjectsHint: 'Нажмите на предмет, чтобы открыть информацию о нём', joinTitle: 'Хотите учиться или работать у нас?', joinText: 'Подайте заявку — после одобрения администрацией ваш кабинет откроется автоматически, повторно регистрироваться не нужно.', joinStudent: 'Заявка ученика', joinTeacher: 'Заявка учителя', approach: 'Наш подход', approachItems: ['Опытные педагоги', 'Обучение на кыргызском языке', 'Методика АЭМ', 'Индивидуальный подход'] },
  kg: { guest: 'Конок', home: 'Башкы', school: 'Мектеп жөнүндө', subjects: 'Предметтер', news: 'Жаңылыктар', map: 'Мектеп картасы', welcome: 'Билимге ишенимдүү кадам.', welcomeSub: 'Bilimjolu балдардын жөндөмүн ачып, өз алдынча ой жүгүртүүгө жана жаңы нерселерди кызыгуу менен үйрөнүүгө жардам берет.', heroTag: 'Жеке мектеп · Бишкек', heroNote: 'Ар бир окуучуга көңүл буруу менен билим берүү', gradeRange: '1–11-класстар', homeAboutTitle: 'Биздин мектеп', homeAboutText: 'Bilimjolu — балдар сапаттуу билим алып, өз алдынча ой жүгүртүүнү жана улуттук баалуулуктарды үйрөнгөн мектеп.', homeExploreTitle: 'Мектеп жөнүндө көбүрөөк билиңиз', schoolDescription: 'Биз окуучуларга жөндөмдөрүн ачууга, билимди ишенимдүү өздөштүрүүгө жана Кыргызстандын маданиятын урматтоого жардам беребиз.', schoolApproach: 'Ар бир окуучуга көңүл буруу менен окутуу', subjectsIntro: 'Багытты тандап, окуу программалары менен таанышыңыз.', newsIntro: 'Мектептин акыркы жаңылыктары жана окуялары.', mapIntro: 'Биз Бишкек шаарында жайгашканбыз. Bilimjolu мектебинде күтөбүз.', director: 'Директор', directorName: 'Касымбекова Гулай', founded: 'Негизделген жылы', address: 'Ауэзов көчөсү, 23, Бишкек', emptyNews: 'Жарыяланган жаңылыктар азырынча жок', loadError: 'Маалыматты жүктөө мүмкүн болгон жок', logout: 'Чыгуу', theme: 'Тема', menu: 'Меню', close: 'Жабуу', back: 'Предметтерге кайтуу', aboutSubject: 'Окуу багыты', subjectsHint: 'Предмет тууралуу маалыматты ачуу үчүн басыңыз', joinTitle: 'Бизде окугуңуз же иштегиңиз келеби?', joinText: 'Арыз тапшырыңыз — администрация жактыргандан кийин кабинетиңиз автоматтык түрдө ачылат, кайра катталуунун кереги жок.', joinStudent: 'Окуучунун арызы', joinTeacher: 'Мугалимдин арызы', approach: 'Биздин мамиле', approachItems: ['Тажрыйбалуу мугалимдер', 'Кыргыз тилинде окутуу', 'АЭМ методикасы', 'Жеке мамиле'] },
  en: { guest: 'Guest', home: 'Home', school: 'About the school', subjects: 'Subjects', news: 'News', map: 'School map', welcome: 'A bright future starts with learning.', welcomeSub: 'At Bilimjolu, students discover their strengths, think independently, and stay curious about the world.', heroTag: 'Private school · Bishkek', heroNote: 'Learning with care for every student', gradeRange: 'Grades 1–11', homeAboutTitle: 'Our school', homeAboutText: 'Bilimjolu is a school where students receive a strong education, develop independent thinking, and learn about national values.', homeExploreTitle: 'Explore Bilimjolu', schoolDescription: 'We help students develop their strengths, build knowledge with confidence, and value the culture and traditions of Kyrgyzstan.', schoolApproach: 'Learning with attention to every student', subjectsIntro: 'Explore our learning areas and discover the subjects we offer.', newsIntro: 'Updates and stories from the Bilimjolu community.', mapIntro: 'Find us in Bishkek. We look forward to welcoming you to Bilimjolu.', director: 'Director', directorName: 'Gulay Kasymbekova', founded: 'Founded', address: '23 Auezov Street, Bishkek', emptyNews: 'There are no published news yet', loadError: 'Unable to load information', logout: 'Sign out', theme: 'Theme', menu: 'Menu', close: 'Close', back: 'Back to subjects', aboutSubject: 'About this subject', subjectsHint: 'Select a subject to view its information', joinTitle: 'Want to study or work with us?', joinText: 'Send an application — once the administration approves it, your cabinet opens automatically. No need to register again.', joinStudent: 'Student application', joinTeacher: 'Teacher application', approach: 'Our approach', approachItems: ['Experienced teachers', 'Kyrgyz-language education', 'AEM methodology', 'Individual approach'] },
}

const pendingCopy: Record<Locale, string> = {
  ru: 'Ваша заявка ученика на рассмотрении. Как только администратор её одобрит, личный кабинет откроется автоматически — повторно регистрироваться не нужно.',
  kg: 'Окуучунун арызы каралып жатат. Администратор жактыргандан кийин жеке кабинет автоматтык түрдө ачылат — кайра катталуунун кереги жок.',
  en: 'Your student application is under review. Once an administrator approves it, your personal cabinet will open automatically — no need to register again.',
}

const LOCALE_TAG: Record<Locale, string> = { ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' }

function localized(value: unknown, lang: Locale): string {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    const values = value as Record<string, unknown>
    const selected = values[lang] ?? values.ru ?? values.kg ?? values.en
    return typeof selected === 'string' ? selected : ''
  }
  return ''
}

function SectionTitle({ eyebrow, title, intro, icon: Icon }: { eyebrow?: string; title: string; intro?: string; icon?: typeof Home }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-bj-brass">{eyebrow}</p>}
        <h1 className="mt-1.5 text-3xl font-black tracking-tight text-bj-ink">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-bj-ink-2">{intro}</p>}
      </div>
      {Icon && <span className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-bj-brass-soft text-bj-brass sm:flex"><Icon className="h-6 w-6" /></span>}
    </div>
  )
}

export default function GuestDashboard({ lang, availableRoles = ['guest'], currentRole = 'guest', pendingStudent = false }: { lang: Locale; availableRoles?: Role[]; currentRole?: Role; pendingStudent?: boolean }) {
  const t = copy[lang] ?? copy.ru
  const [active, setActive] = useState<Tab>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)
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

  useEffect(() => {
    const timer = window.setTimeout(() => setDark(window.localStorage.getItem(THEME_KEY) === 'dark'), 0)
    return () => window.clearTimeout(timer)
  }, [])

  function toggleTheme() {
    setDark(value => {
      const next = !value
      window.localStorage.setItem(THEME_KEY, next ? 'dark' : 'light')
      return next
    })
  }

  function selectTab(tab: Tab) {
    setLoadError('')
    setLoading(tab !== active && (tab === 'subjects' || tab === 'news'))
    setActive(tab)
    setMenuOpen(false)
    if (tab !== 'subjects') setSelectedSubject(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  const loader = <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-bj-brass" /></div>
  const errorBox = <p role="alert" className="rounded-2xl border border-bj-bad/30 bg-bj-bad-soft p-4 font-semibold text-bj-bad">{loadError}</p>

  return <div className={`bj-theme min-h-screen ${dark ? 'bj-dark' : ''}`}>
    <header className="sticky top-0 z-30 border-b border-bj-line bg-bj-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[72px] w-full max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:gap-6">
        <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-bj-line text-bj-ink lg:hidden" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? t.close : t.menu} aria-expanded={menuOpen}>{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        <button onClick={() => selectTab('home')} className="flex shrink-0 items-center gap-3 text-left" aria-label="Bilimjolu">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-bj-navy text-[#F4ECDF] shadow-sm"><GraduationCap className="h-6 w-6" /></span>
          <span><span className="block text-[17px] font-black leading-tight tracking-tight text-bj-ink">Bilimjolu</span><span className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-bj-brass sm:block">{t.heroTag}</span></span>
        </button>
        <nav aria-label={t.menu} className="ml-2 hidden items-center gap-1 lg:flex">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} aria-current={active === id ? 'page' : undefined} className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${active === id ? 'bg-bj-navy text-white shadow-sm' : 'text-bj-ink-2 hover:bg-bj-surface-2 hover:text-bj-ink'}`}><Icon className={`h-[17px] w-[17px] ${active === id ? 'text-[#D4B78E]' : ''}`} />{label}</button>)}</nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <RoleSwitcher currentRole={currentRole} availableRoles={availableRoles} lang={lang} />
          <span className="hidden items-center gap-2 rounded-full border border-bj-line bg-bj-surface-2 px-3 py-2 text-sm font-bold text-bj-ink-2 sm:inline-flex"><UserRound className="h-4 w-4 text-bj-brass" />{t.guest}</span>
          <button type="button" onClick={toggleTheme} className="rounded-xl border border-bj-line bg-bj-surface p-2.5 text-bj-ink-2 hover:text-bj-ink" aria-label={t.theme} title={t.theme}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          <button type="button" onClick={() => void signOut({ callbackUrl: '/register' })} className="inline-flex items-center gap-2 rounded-xl border border-bj-line bg-bj-surface px-3 py-2.5 text-sm font-bold text-bj-ink-2 hover:border-bj-bad/40 hover:text-bj-bad" title={t.logout}><LogOut className="h-4 w-4" /><span className="hidden md:inline">{t.logout}</span></button>
        </div>
      </div>
    </header>
    {menuOpen && <nav aria-label={t.menu} className="fixed inset-x-0 top-[73px] z-20 grid gap-1 border-b border-bj-line bg-bj-surface p-3 shadow-xl lg:hidden">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} aria-current={active === id ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left font-bold transition ${active === id ? 'bg-bj-navy text-white' : 'text-bj-ink hover:bg-bj-surface-2'}`}><Icon className="h-5 w-5" />{label}<ArrowRight className="ml-auto h-4 w-4 opacity-50" /></button>)}</nav>}

    <main className="mx-auto max-w-[1360px] space-y-7 px-4 py-6 sm:px-6 sm:py-9">
      {pendingStudent && <div role="status" className="flex items-start gap-3 rounded-2xl border border-bj-warn/30 bg-bj-warn-soft px-5 py-4 text-sm font-semibold text-bj-warn"><Clock className="mt-0.5 h-4 w-4 shrink-0" />{pendingCopy[lang] ?? pendingCopy.ru}</div>}
      <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }} className="space-y-6">

      {active === 'home' && <>
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#1A2744] text-white shadow-[0_28px_70px_rgba(26,39,68,0.25)]">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_10%,rgba(196,168,130,0.28),transparent_40%),radial-gradient(ellipse_at_0%_100%,rgba(46,65,117,0.9),transparent_55%)]" />
          <div aria-hidden="true" className="absolute -right-24 -top-44 -z-10 h-[34rem] w-[34rem] rounded-full border-[54px] border-white/[0.04]" />
          <div aria-hidden="true" className="absolute bottom-0 left-0 h-1.5 w-2/3 bg-gradient-to-r from-[#C4A882] to-transparent" />
          <div className="grid min-h-[460px] items-center gap-8 px-6 py-10 sm:px-10 lg:grid-cols-[1.15fr,0.85fr] lg:px-14">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-xs font-bold tracking-wide text-[#E8D9C1]"><School className="h-4 w-4" />{t.heroTag}</div>
              <h1 className="max-w-3xl text-[2.5rem] font-black leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-[3.5rem]">{t.welcome}</h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">{t.welcomeSub}</p>
              <div className="mt-8 flex flex-wrap gap-3">{nav.slice(1, 4).map(({ id, label, icon: Icon }, index) => <button key={id} onClick={() => selectTab(id)} className={`group inline-flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-bold transition hover:-translate-y-0.5 ${index === 0 ? 'bg-[#F4ECDF] text-[#1A2744] hover:bg-white' : 'border border-white/15 bg-white/[0.07] text-white hover:bg-white/[0.14]'}`}><Icon className={`h-4 w-4 ${index === 0 ? 'text-[#8B6F47]' : 'text-[#D4B78E]'}`} />{label}<ArrowRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5" /></button>)}</div>
              <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-white/60"><MapPin className="h-4 w-4 text-[#D4B78E]" />{t.address}</div>
            </div>
            <div className="relative mx-auto w-full max-w-[420px]">
              <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} className="rounded-[1.75rem] border border-white/15 bg-white/[0.06] p-6 backdrop-blur-md">
                <div className="relative mb-5 flex min-h-[190px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#243358]/70">
                  <div aria-hidden="true" className="absolute h-44 w-44 rounded-full border border-[#C4A882]/25" />
                  <div aria-hidden="true" className="absolute h-28 w-28 rounded-full border border-[#C4A882]/25" />
                  <span className="relative flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-[#F4ECDF] text-[#1A2744] shadow-2xl"><Building2 className="h-12 w-12" strokeWidth={1.6} /></span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4"><CalendarDays className="mb-2 h-4 w-4 text-[#D4B78E]" /><p className="text-xs font-semibold text-white/60">{t.founded}</p><p className="mt-0.5 text-xl font-black">2010</p></div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4"><BookOpen className="mb-2 h-4 w-4 text-[#D4B78E]" /><p className="text-xs font-semibold text-white/60">{t.heroNote}</p><p className="mt-0.5 text-lg font-black">{t.gradeRange}</p></div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          <article className="rounded-3xl border border-bj-line bg-bj-surface p-6 sm:p-8 lg:col-span-2">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-bj-brass-soft text-bj-brass"><Building2 className="h-6 w-6" /></div>
            <h2 className="text-xl font-black tracking-tight text-bj-ink">{t.homeAboutTitle}</h2>
            <p className="mt-3 leading-7 text-bj-ink-2">{t.homeAboutText}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">{t.approachItems.map(item => <div key={item} className="flex items-center gap-3 rounded-xl border border-bj-line bg-bj-surface-2 px-4 py-3 text-sm font-bold text-bj-ink"><HeartHandshake className="h-4 w-4 shrink-0 text-bj-brass" />{item}</div>)}</div>
            <div className="mt-6 grid gap-4 border-t border-bj-line pt-5 sm:grid-cols-2">
              <div><p className="text-xs font-bold uppercase tracking-wide text-bj-muted">{t.director}</p><p className="mt-1 font-bold text-bj-ink">{t.directorName}</p></div>
              <div><p className="text-xs font-bold uppercase tracking-wide text-bj-muted">{t.founded}</p><p className="mt-1 font-bold text-bj-ink">2010</p></div>
            </div>
          </article>
          <article className="flex flex-col rounded-3xl border border-bj-brass/40 bg-bj-brass-soft p-6 sm:p-8">
            <h2 className="text-xl font-black tracking-tight text-bj-ink">{t.joinTitle}</h2>
            <p className="mt-3 flex-1 text-sm leading-6 text-bj-ink-2">{t.joinText}</p>
            <div className="mt-6 space-y-3">
              <Link href="/register/student" className="flex items-center gap-3 rounded-2xl bg-[#1A2744] px-4 py-3.5 font-bold text-white transition hover:-translate-y-0.5"><GraduationCap className="h-5 w-5 text-[#D4B78E]" />{t.joinStudent}<ArrowRight className="ml-auto h-4 w-4 opacity-60" /></Link>
              <Link href="/register/teacher" className="flex items-center gap-3 rounded-2xl border border-bj-line bg-bj-surface px-4 py-3.5 font-bold text-bj-ink transition hover:-translate-y-0.5"><UsersRound className="h-5 w-5 text-bj-brass" />{t.joinTeacher}<ArrowRight className="ml-auto h-4 w-4 opacity-60" /></Link>
            </div>
          </article>
        </section>

        <section className="rounded-3xl border border-bj-line bg-bj-surface p-6 sm:p-8">
          <h2 className="text-xl font-black tracking-tight text-bj-ink">{t.homeExploreTitle}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{nav.slice(1).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} className="group flex items-center gap-3 rounded-2xl border border-bj-line bg-bj-surface-2 px-4 py-4 text-left font-bold text-bj-ink transition hover:-translate-y-0.5 hover:border-bj-brass/60"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bj-surface text-bj-brass"><Icon className="h-5 w-5" /></span><span className="flex-1">{label}</span><ArrowRight className="h-4 w-4 text-bj-muted transition group-hover:translate-x-0.5" /></button>)}</div>
        </section>
      </>}

      {active === 'school' && <section className="space-y-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#1A2744] p-7 text-white sm:p-10">
          <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/[0.05]" />
          <div aria-hidden="true" className="absolute bottom-0 left-0 h-1.5 w-1/2 bg-gradient-to-r from-[#C4A882] to-transparent" />
          <div className="relative max-w-3xl"><div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4ECDF] text-[#1A2744]"><Building2 className="h-6 w-6" /></div><h1 className="text-3xl font-black tracking-tight sm:text-4xl">{t.school}</h1><p className="mt-4 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">{t.schoolDescription}</p></div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <motion.article whileHover={{ y: -4 }} className="rounded-3xl border border-bj-line bg-bj-surface p-6"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-bj-brass-soft text-bj-brass"><GraduationCap className="h-6 w-6" /></div><p className="text-xs font-bold uppercase tracking-wider text-bj-muted">{t.director}</p><h2 className="mt-2 text-lg font-black text-bj-ink">{t.directorName}</h2><p className="mt-3 text-sm leading-6 text-bj-ink-2">{t.schoolApproach}</p></motion.article>
          <motion.article whileHover={{ y: -4 }} className="rounded-3xl border border-bj-line bg-bj-surface p-6"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-bj-brass-soft text-bj-brass"><BookOpen className="h-6 w-6" /></div><p className="text-xs font-bold uppercase tracking-wider text-bj-muted">{t.subjects}</p><h2 className="mt-2 text-lg font-black text-bj-ink">{t.homeExploreTitle}</h2><p className="mt-3 text-sm leading-6 text-bj-ink-2">{t.subjectsIntro}</p><button onClick={() => selectTab('subjects')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-bj-brass hover:underline">{t.subjects}<ArrowRight className="h-4 w-4" /></button></motion.article>
          <motion.article whileHover={{ y: -4 }} className="rounded-3xl border border-bj-line bg-bj-surface p-6"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-bj-brass-soft text-bj-brass"><MapPin className="h-6 w-6" /></div><p className="text-xs font-bold uppercase tracking-wider text-bj-muted">{t.founded}</p><h2 className="mt-2 text-lg font-black text-bj-ink">2010</h2><p className="mt-3 text-sm leading-6 text-bj-ink-2">{t.address}</p><button onClick={() => selectTab('map')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-bj-brass hover:underline">{t.map}<ArrowRight className="h-4 w-4" /></button></motion.article>
        </div>
      </section>}

      {active === 'subjects' && <section className="page-enter">
        <SectionTitle eyebrow="Bilimjolu" title={t.subjects} intro={t.subjectsIntro} />
        {loading ? loader : loadError ? errorBox : selectedSubject ? (() => {
          const name = localized(selectedSubject.name, lang) || getSubjectConfig(selectedSubject.code).names[lang]
          const config = getSubjectConfig(SUBJECT_BY_CODE[selectedSubject.code] ? selectedSubject.code : guessSubjectCode(name))
          const Icon = config.icon
          return <section className="overflow-hidden rounded-3xl border border-bj-line bg-bj-surface">
            <div className="relative overflow-hidden p-6 text-white sm:p-9" style={{ background: config.cardGradient }}>
              <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/10" />
              <div className="relative">
                <button type="button" onClick={() => setSelectedSubject(null)} className="mb-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"><ArrowLeft className="h-4 w-4" />{t.back}</button>
                <div className="flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15"><Icon className="h-8 w-8" /></span><div><p className="text-sm font-semibold text-white/70">Bilimjolu · {t.subjects}</p><h2 className="mt-1 text-2xl font-black sm:text-3xl">{name}</h2></div></div>
                <p className="mt-5 max-w-2xl text-base leading-7 text-white/85">{localized(selectedSubject.description, lang) || config.tagline[lang]}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-6 sm:p-8"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bj-brass-soft text-bj-brass"><BookOpen className="h-5 w-5" /></span><div><h3 className="font-bold text-bj-ink">{t.aboutSubject}</h3><p className="mt-1 text-sm leading-6 text-bj-ink-2">{localized(selectedSubject.description, lang) || config.tagline[lang]}</p></div></div>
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
            <div className="mb-5 flex items-center justify-between gap-4"><p className="text-sm text-bj-muted">{t.subjectsHint}</p><span className="rounded-full bg-bj-brass-soft px-3 py-1 text-xs font-bold text-bj-brass">{items.length}</span></div>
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
        <SectionTitle eyebrow="Bilimjolu" title={t.news} intro={t.newsIntro} icon={Newspaper} />
        {loading ? loader : loadError ? errorBox : news.length ? <div className="grid gap-4 md:grid-cols-2">{news.map((post, index) => <motion.article key={post.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.05, 0.3) }} className="relative overflow-hidden rounded-3xl border border-bj-line bg-bj-surface p-6"><div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#C4A882] to-[#8B6F47]" /><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-bj-brass"><Newspaper className="h-4 w-4" />{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString(LOCALE_TAG[lang]) : 'Bilimjolu'}</div><h2 className="mt-4 text-lg font-black leading-snug text-bj-ink">{localized(post.title, lang)}</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-bj-ink-2">{localized(post.body, lang)}</p></motion.article>)}</div> : <div className="rounded-3xl border border-dashed border-bj-line bg-bj-surface p-10 text-center"><Newspaper className="mx-auto h-9 w-9 text-bj-muted" /><p className="mt-3 font-semibold text-bj-muted">{t.emptyNews}</p></div>}
      </section>}

      {active === 'map' && <section>
        <SectionTitle eyebrow="Bilimjolu" title={t.map} intro={t.mapIntro} />
        <div className="overflow-hidden rounded-3xl border border-bj-line bg-bj-surface"><div className="flex items-center gap-3 border-b border-bj-line px-5 py-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bj-brass-soft text-bj-brass"><MapPin className="h-5 w-5" /></span><div><p className="font-bold text-bj-ink">Bilimjolu</p><p className="text-sm text-bj-muted">{t.address}</p></div></div><SchoolMap locale={lang} /></div>
      </section>}
      </motion.div>
    </main>
  </div>
}
