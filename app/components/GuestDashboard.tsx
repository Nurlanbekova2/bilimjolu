'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, BookOpen, Building2, CalendarDays, Clock, GraduationCap, HeartHandshake, Home,
  Lightbulb, Loader2, Trophy, LogOut, MapPin, Menu, Moon, Newspaper, Search, Sun, UserRound, UsersRound, X,
} from 'lucide-react'
import RoleSwitcher from '@/app/components/RoleSwitcher'
import SchoolMap from '@/app/components/SchoolMap'
import { AnimatedSubjectCard } from '@/app/components/subjects/AnimatedSubjectCard'
import { GenericSubjectIllustration, SubjectIllustration } from '@/app/components/subjects/SubjectIllustration'
import SubjectQuiz from '@/app/components/SubjectQuiz'
import { resolveSubjects } from '@/lib/subject-catalog'
import { SUBJECTS } from '@/lib/subject-config'
import { getSubjectInfo } from '@/lib/subject-info'

type Locale = 'ru' | 'kg' | 'en'
type Role = 'student' | 'teacher' | 'guest'
type Tab = 'home' | 'school' | 'subjects' | 'news' | 'map'
type Subject = { id: string; code: string; name: unknown; description: unknown }
type Post = { id: string; title: unknown; body: unknown; publishedAt: string | null }

const THEME_KEY = 'bilimjolu-theme'

const copy = {
  ru: { guest: 'Гость', home: 'Главная', school: 'О школе', subjects: 'Предметы', news: 'Новости', map: 'Карта школы', welcome: 'Большие знания. Уверенный старт.', welcomeSub: 'В Bilimjolu дети раскрывают способности, учатся мыслить самостоятельно и с интересом открывают новое.', heroTag: 'Частная школа · Бишкек', heroNote: 'Образование с вниманием к каждому', gradeRange: '1–11 классы', homeAboutTitle: 'Наша школа', homeAboutText: 'Bilimjolu — школа, где дети получают качественное образование, развивают самостоятельное мышление и знакомятся с национальными ценностями.', homeExploreTitle: 'Узнайте больше о школе', schoolDescription: 'Мы помогаем ученикам раскрывать способности, уверенно осваивать знания и уважать культуру и традиции Кыргызстана.', schoolApproach: 'Обучение с вниманием к каждому ученику', subjectsIntro: 'Выберите направление и познакомьтесь с программами обучения.', newsIntro: 'Актуальные события и новости школы.', mapIntro: 'Мы находимся в Бишкеке. Будем рады видеть вас в Bilimjolu.', director: 'Директор', directorName: 'Касымбекова Гулай Толобаевна', founded: 'Год основания', address: 'ул. Ауэзова, 23, Бишкек', emptyNews: 'Опубликованных новостей пока нет', loadError: 'Не удалось загрузить информацию', logout: 'Выйти', theme: 'Тема', menu: 'Меню', close: 'Закрыть', back: 'Назад к предметам', aboutSubject: 'О предмете', facts: 'Интересные факты', quiz: 'Проверь свои знания', quizNote: 'Пробный тест: результат не сохраняется. Баллы XP начисляются ученикам школы.', subjectsHint: 'Нажмите на предмет, чтобы открыть информацию о нём', joinTitle: 'Хотите учиться или работать у нас?', joinText: 'Подайте заявку — после одобрения администрацией ваш кабинет откроется автоматически, повторно регистрироваться не нужно.', joinStudent: 'Заявка ученика', joinTeacher: 'Заявка учителя', approach: 'Наш подход', searchSubject: 'Поиск предмета', noSubjectsFound: 'Предметы не найдены', language: 'Язык', approachItems: ['Опытные педагоги', 'Обучение на кыргызском языке', 'Методика АЭМ', 'Индивидуальный подход'] },
  kg: { guest: 'Конок', home: 'Башкы', school: 'Мектеп жөнүндө', subjects: 'Предметтер', news: 'Жаңылыктар', map: 'Мектеп картасы', welcome: 'Билимге ишенимдүү кадам.', welcomeSub: 'Bilimjolu балдардын жөндөмүн ачып, өз алдынча ой жүгүртүүгө жана жаңы нерселерди кызыгуу менен үйрөнүүгө жардам берет.', heroTag: 'Жеке мектеп · Бишкек', heroNote: 'Ар бир окуучуга көңүл буруу менен билим берүү', gradeRange: '1–11-класстар', homeAboutTitle: 'Биздин мектеп', homeAboutText: 'Bilimjolu — балдар сапаттуу билим алып, өз алдынча ой жүгүртүүнү жана улуттук баалуулуктарды үйрөнгөн мектеп.', homeExploreTitle: 'Мектеп жөнүндө көбүрөөк билиңиз', schoolDescription: 'Биз окуучуларга жөндөмдөрүн ачууга, билимди ишенимдүү өздөштүрүүгө жана Кыргызстандын маданиятын урматтоого жардам беребиз.', schoolApproach: 'Ар бир окуучуга көңүл буруу менен окутуу', subjectsIntro: 'Багытты тандап, окуу программалары менен таанышыңыз.', newsIntro: 'Мектептин акыркы жаңылыктары жана окуялары.', mapIntro: 'Биз Бишкек шаарында жайгашканбыз. Bilimjolu мектебинде күтөбүз.', director: 'Директор', directorName: 'Касымбекова Гулай', founded: 'Негизделген жылы', address: 'Ауэзов көчөсү, 23, Бишкек', emptyNews: 'Жарыяланган жаңылыктар азырынча жок', loadError: 'Маалыматты жүктөө мүмкүн болгон жок', logout: 'Чыгуу', theme: 'Тема', menu: 'Меню', close: 'Жабуу', back: 'Предметтерге кайтуу', aboutSubject: 'Сабак жөнүндө', facts: 'Кызыктуу фактылар', quiz: 'Билимиңди текшер', quizNote: 'Сыноо тести: жыйынтык сакталбайт. XP упайлары мектептин окуучуларына берилет.', subjectsHint: 'Предмет тууралуу маалыматты ачуу үчүн басыңыз', joinTitle: 'Бизде окугуңуз же иштегиңиз келеби?', joinText: 'Арыз тапшырыңыз — администрация жактыргандан кийин кабинетиңиз автоматтык түрдө ачылат, кайра катталуунун кереги жок.', joinStudent: 'Окуучунун арызы', joinTeacher: 'Мугалимдин арызы', approach: 'Биздин мамиле', searchSubject: 'Предмет издөө', noSubjectsFound: 'Предметтер табылган жок', language: 'Тил', approachItems: ['Тажрыйбалуу мугалимдер', 'Кыргыз тилинде окутуу', 'АЭМ методикасы', 'Жеке мамиле'] },
  en: { guest: 'Guest', home: 'Home', school: 'About the school', subjects: 'Subjects', news: 'News', map: 'School map', welcome: 'A bright future starts with learning.', welcomeSub: 'At Bilimjolu, students discover their strengths, think independently, and stay curious about the world.', heroTag: 'Private school · Bishkek', heroNote: 'Learning with care for every student', gradeRange: 'Grades 1–11', homeAboutTitle: 'Our school', homeAboutText: 'Bilimjolu is a school where students receive a strong education, develop independent thinking, and learn about national values.', homeExploreTitle: 'Explore Bilimjolu', schoolDescription: 'We help students develop their strengths, build knowledge with confidence, and value the culture and traditions of Kyrgyzstan.', schoolApproach: 'Learning with attention to every student', subjectsIntro: 'Explore our learning areas and discover the subjects we offer.', newsIntro: 'Updates and stories from the Bilimjolu community.', mapIntro: 'Find us in Bishkek. We look forward to welcoming you to Bilimjolu.', director: 'Director', directorName: 'Gulay Kasymbekova', founded: 'Founded', address: '23 Auezov Street, Bishkek', emptyNews: 'There are no published news yet', loadError: 'Unable to load information', logout: 'Sign out', theme: 'Theme', menu: 'Menu', close: 'Close', back: 'Back to subjects', aboutSubject: 'About this subject', facts: 'Interesting facts', quiz: 'Test your knowledge', quizNote: 'Practice test (questions in Russian): your result is not saved. XP is awarded to school students.', subjectsHint: 'Select a subject to view its information', joinTitle: 'Want to study or work with us?', joinText: 'Send an application — once the administration approves it, your cabinet opens automatically. No need to register again.', joinStudent: 'Student application', joinTeacher: 'Teacher application', approach: 'Our approach', searchSubject: 'Search subjects', noSubjectsFound: 'No subjects found', language: 'Language', approachItems: ['Experienced teachers', 'Kyrgyz-language education', 'AEM methodology', 'Individual approach'] },
}

const pendingCopy: Record<Locale, string> = {
  ru: 'Ваша заявка ученика на рассмотрении. Как только администратор её одобрит, личный кабинет откроется автоматически — повторно регистрироваться не нужно.',
  kg: 'Окуучунун арызы каралып жатат. Администратор жактыргандан кийин жеке кабинет автоматтык түрдө ачылат — кайра катталуунун кереги жок.',
  en: 'Your student application is under review. Once an administrator approves it, your personal cabinet will open automatically — no need to register again.',
}

const LOCALE_TAG: Record<Locale, string> = { ru: 'ru-RU', kg: 'ky-KG', en: 'en-GB' }

const HERO_SUBJECTS = ['mathematics', 'physics', 'chemistry', 'informatics'].map(code => SUBJECTS.find(s => s.code === code)!).filter(Boolean)
// Phones: a tidy 2×2 grid. From sm up: a loose floating cluster.
const HERO_POSITIONS = ['left-0 top-0 sm:left-[4%] sm:top-[2%]', 'right-0 top-3 sm:right-[2%] sm:top-0', 'bottom-0 right-0 sm:bottom-[12%] sm:right-[2%]', 'bottom-3 left-0 sm:bottom-0 sm:left-[38%]']
const HERO_SIZES = ['h-20 w-24 sm:h-28 sm:w-28', 'h-20 w-24 sm:h-24 sm:w-24', 'h-20 w-24 sm:h-24 sm:w-24', 'h-20 w-24 sm:h-20 sm:w-20']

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
  const router = useRouter()
  const [active, setActive] = useState<Tab>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(true)
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [subjectQuery, setSubjectQuery] = useState('')
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [news, setNews] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const nav: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.home, icon: Home }, { id: 'school', label: t.school, icon: Building2 },
    { id: 'subjects', label: t.subjects, icon: BookOpen }, { id: 'news', label: t.news, icon: Newspaper }, { id: 'map', label: t.map, icon: MapPin },
  ]

  // Every school subject with trilingual names, merged duplicates and its visual style.
  const catalog = useMemo(() => resolveSubjects(subjects), [subjects])
  const visibleSubjects = useMemo(() => {
    const q = subjectQuery.trim().toLowerCase()
    if (!q) return catalog
    return catalog.filter(s => [s.names.ru, s.names.kg, s.names.en, s.tagline[lang]].some(v => v.toLowerCase().includes(q)))
  }, [catalog, subjectQuery, lang])
  const selected = catalog.find(s => s.key === selectedKey) ?? null
  const selectedInfo = selected ? getSubjectInfo(selected.key, selected.illustration) : null
  // Split the welcome line so the last sentence gets the gold gradient.
  const heroTitle = t.welcome.includes('. ') ? [t.welcome.slice(0, t.welcome.indexOf('. ') + 1), t.welcome.slice(t.welcome.indexOf('. ') + 2)] : [t.welcome]

  // Restore the saved theme and the tab from ?tab= (kept when switching language).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDark(window.localStorage.getItem(THEME_KEY) !== 'light')
      const tab = new URLSearchParams(window.location.search).get('tab') as Tab | null
      if (tab && ['school', 'subjects', 'news', 'map'].includes(tab)) selectTab(tab)
    }, 0)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleTheme() {
    setDark(value => {
      const next = !value
      window.localStorage.setItem(THEME_KEY, next ? 'dark' : 'light')
      return next
    })
  }

  function changeLang(next: string) {
    const params = new URLSearchParams(window.location.search)
    if (active === 'home') params.delete('tab')
    else params.set('tab', active)
    const query = params.toString()
    router.push(`/${next}/dashboard${query ? `?${query}` : ''}`)
  }

  function selectTab(tab: Tab) {
    setLoadError('')
    setLoading(tab !== active && (tab === 'subjects' || tab === 'news'))
    setActive(tab)
    setMenuOpen(false)
    if (tab !== 'subjects') { setSelectedKey(null); setSubjectQuery('') }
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

  const loader = <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-bj-brass" /></div>
  const errorBox = <p role="alert" className="rounded-2xl border border-bj-bad/30 bg-bj-bad-soft p-4 font-semibold text-bj-bad">{loadError}</p>

  return <div className={`bj-theme relative min-h-screen ${dark ? 'bj-dark' : ''}`}>
    <div aria-hidden="true" className="bj-backdrop">
      <div className="lp-aurora left-[-12%] top-[-18%] h-[560px] w-[560px] bg-[#2f4a8a]" />
      <div className="lp-aurora right-[-10%] top-[20%] h-[500px] w-[500px] bg-[#8B6F47]" style={{ animationDelay: '-6s' }} />
      <div className="lp-aurora bottom-[-20%] left-[30%] h-[460px] w-[460px] bg-[#5b3fa8]/60" style={{ animationDelay: '-11s' }} />
      <div className="lp-grid absolute inset-0" />
    </div>
    <header className="sticky top-0 z-30 border-b border-bj-line bg-bj-bg/75 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[64px] w-full max-w-[1400px] items-center gap-2.5 px-3 sm:min-h-[72px] sm:gap-3 sm:px-6 xl:gap-6">
        <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-bj-line text-bj-ink xl:hidden" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? t.close : t.menu} aria-expanded={menuOpen}>{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        <button onClick={() => selectTab('home')} className="flex shrink-0 items-center gap-3 text-left" aria-label="Bilimjolu">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-bj-navy text-[#F4ECDF] shadow-sm"><GraduationCap className="h-6 w-6" /></span>
          <span className="hidden min-[440px]:block"><span className="block text-[17px] font-black leading-tight tracking-tight text-bj-ink">Bilimjolu</span><span className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-bj-brass sm:block">{t.heroTag}</span></span>
        </button>
        <nav aria-label={t.menu} className="ml-2 hidden items-center gap-1 xl:flex">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} aria-current={active === id ? 'page' : undefined} className={`relative flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition 2xl:px-3.5 ${active === id ? 'bj-active bg-bj-navy text-white shadow-sm' : 'text-bj-ink-2 hover:bg-bj-surface-2 hover:text-bj-ink'}`}><Icon className={`h-[17px] w-[17px] ${active === id ? 'text-[#D4B78E]' : ''}`} />{label}</button>)}</nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <RoleSwitcher currentRole={currentRole} availableRoles={availableRoles} lang={lang} />
          <span className="hidden items-center gap-2 rounded-full border border-bj-line bg-bj-surface-2 px-3 py-2 text-sm font-bold text-bj-ink-2 2xl:inline-flex"><UserRound className="h-4 w-4 text-bj-brass" />{t.guest}</span>
          <div role="group" aria-label={t.language} className="flex items-center gap-0.5 rounded-xl border border-bj-line bg-bj-surface-2 p-1">
            {(['ru', 'kg', 'en'] as const).map(code => (
              <button key={code} type="button" onClick={() => code !== lang && changeLang(code)} aria-pressed={code === lang} className={`min-h-8 rounded-lg px-2 py-1.5 text-xs font-black uppercase transition ${code === lang ? 'bj-active bg-bj-navy text-white shadow-sm' : 'text-bj-ink-2 hover:bg-bj-surface hover:text-bj-ink'}`}>{code}</button>
            ))}
          </div>
          <button type="button" onClick={toggleTheme} className="hidden rounded-xl border border-bj-line bg-bj-surface p-2.5 text-bj-ink-2 hover:text-bj-ink sm:block" aria-label={t.theme} title={t.theme}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          <button type="button" onClick={() => void signOut({ callbackUrl: '/register' })} className="hidden items-center gap-2 rounded-xl border border-bj-line bg-bj-surface px-3 py-2.5 text-sm font-bold text-bj-ink-2 hover:border-bj-bad/40 hover:text-bj-bad sm:inline-flex" title={t.logout} aria-label={t.logout}><LogOut className="h-4 w-4" /><span className="hidden md:inline">{t.logout}</span></button>
        </div>
      </div>
    </header>
    {menuOpen && <nav aria-label={t.menu} className="fixed inset-x-0 top-[65px] z-20 grid max-h-[calc(100dvh-65px)] gap-1 overflow-y-auto sm:top-[73px] border-b border-bj-line bg-bj-surface p-3 shadow-xl xl:hidden">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectTab(id)} aria-current={active === id ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left font-bold transition ${active === id ? 'bj-active bg-bj-navy text-white' : 'text-bj-ink hover:bg-bj-surface-2'}`}><Icon className="h-5 w-5" />{label}<ArrowRight className="ml-auto h-4 w-4 opacity-50" /></button>)}
      {/* On phones the header has no room for these two */}
      <div className="mt-1 grid grid-cols-2 gap-2 border-t border-bj-line pt-3 sm:hidden">
        <button type="button" onClick={toggleTheme} className="flex items-center justify-center gap-2 rounded-xl border border-bj-line px-3 py-3 text-sm font-bold text-bj-ink">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{t.theme}</button>
        <button type="button" onClick={() => void signOut({ callbackUrl: '/register' })} className="flex items-center justify-center gap-2 rounded-xl border border-bj-line px-3 py-3 text-sm font-bold text-bj-bad"><LogOut className="h-4 w-4" />{t.logout}</button>
      </div>
    </nav>}

    <main className="relative z-10 mx-auto max-w-[1360px] space-y-7 px-4 py-6 sm:px-6 sm:py-9">
      {pendingStudent && <div role="status" className="flex items-start gap-3 rounded-2xl border border-bj-warn/30 bg-bj-warn-soft px-5 py-4 text-sm font-semibold text-bj-warn"><Clock className="mt-0.5 h-4 w-4 shrink-0" />{pendingCopy[lang] ?? pendingCopy.ru}</div>}
      <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }} className="space-y-6">

      {active === 'home' && <>
        <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-[#0f1830] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.6)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="lp-aurora left-[-10%] top-[-30%] h-[420px] w-[420px] bg-[#2f4a8a]" />
            <div className="lp-aurora right-[-8%] top-[10%] h-[380px] w-[380px] bg-[#8B6F47]" style={{ animationDelay: '-7s' }} />
            <div className="lp-grid absolute inset-0" />
          </div>
          <div className="grid min-h-[480px] items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-14">
            <div>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="lp-glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide text-white/85">
                <span className="relative flex h-2 w-2"><span className="lp-ping absolute inset-0 rounded-full bg-emerald-400" /><span className="relative h-2 w-2 rounded-full bg-emerald-400" /></span>{t.heroTag} · {t.gradeRange}
              </motion.div>
              <h1 className="max-w-3xl text-[2.5rem] font-black leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]">
                {heroTitle.map((part, i) => (
                  <motion.span key={`${lang}-${i}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 + i * 0.15 }} className={`block ${i === heroTitle.length - 1 ? 'lp-gradient-text pb-1' : ''}`}>{part}</motion.span>
                ))}
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }} className="mt-5 max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">{t.welcomeSub}</motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }} className="mt-8 flex flex-wrap gap-3">{nav.slice(1, 4).map(({ id, label, icon: Icon }, index) => <button key={id} onClick={() => selectTab(id)} className={`group inline-flex items-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-black transition hover:-translate-y-0.5 ${index === 0 ? 'bg-gradient-to-r from-[#D4B78E] via-[#ecd5ab] to-[#C4A882] text-[#1A2744] shadow-[0_18px_50px_-12px_rgba(212,183,142,0.6)]' : 'lp-glass text-white hover:bg-white/[0.12]'}`}><Icon className={`h-4 w-4 ${index === 0 ? 'text-[#8B6F47]' : 'text-[#D4B78E]'}`} />{label}<ArrowRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5" /></button>)}</motion.div>
              <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-white/55"><MapPin className="h-4 w-4 text-[#D4B78E]" />{t.address}</div>
            </div>
            <div aria-hidden="true" className="relative mx-auto h-[280px] w-full max-w-[440px] sm:h-[360px]">
              {HERO_SUBJECTS.map((s, i) => (
                <motion.div key={s.code} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.4 + i * 0.18 }} className={`absolute ${HERO_POSITIONS[i]}`}>
                  <div className={`${i % 2 ? 'lp-float-slow' : 'lp-float'} rounded-[28px] p-3 shadow-2xl`} style={{ background: s.cardGradient, boxShadow: `0 30px 70px -25px ${s.colors.glow}`, animationDelay: `${i * 0.7}s` }}>
                    <div className={HERO_SIZES[i]}><SubjectIllustration code={s.code} /></div>
                    <p className="mt-1 text-center text-xs font-black">{s.names[lang]}</p>
                  </div>
                </motion.div>
              ))}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.2 }} className="lp-glass lp-float absolute left-0 top-[54%] hidden items-center sm:flex gap-3 rounded-2xl px-4 py-3 shadow-2xl" style={{ animationDelay: '1.2s' }}>
                <CalendarDays className="h-5 w-5 text-[#D4B78E]" /><div><p className="text-[11px] font-semibold text-white/55">{t.founded}</p><p className="text-lg font-black leading-tight">2010</p></div>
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
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-[#0f1830] p-7 text-white sm:p-10"><div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"><div className="lp-aurora right-[-10%] top-[-40%] h-[380px] w-[380px] bg-[#8B6F47]" /><div className="lp-grid absolute inset-0" /></div>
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
        {loading ? <><SectionTitle eyebrow="Bilimjolu" title={t.subjects} intro={t.subjectsIntro} />{loader}</> : loadError ? <><SectionTitle eyebrow="Bilimjolu" title={t.subjects} intro={t.subjectsIntro} />{errorBox}</> : selected ? (
          <div className="space-y-6"><motion.section key={selected.key} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: 'easeOut' }} className="overflow-hidden rounded-3xl border border-bj-line bg-bj-surface">
            <div className="relative overflow-hidden p-6 text-white sm:p-10" style={{ background: selected.cardGradient }}>
              <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/10" />
              <div aria-hidden="true" className="pointer-events-none absolute right-10 top-10 h-48 w-48 rounded-full opacity-40 blur-3xl" style={{ background: selected.glow }} />
              <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
                <div>
                  <button type="button" onClick={() => setSelectedKey(null)} className="mb-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"><ArrowLeft className="h-4 w-4" />{t.back}</button>
                  <p className="text-sm font-semibold text-white/70">Bilimjolu · {t.subjects}</p>
                  <h2 className="mt-1 text-3xl font-black sm:text-4xl">{selected.names[lang]}</h2>
                  <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">{selected.tagline[lang]}</p>
                </div>
                <div className="mx-auto h-40 w-40 drop-shadow-2xl sm:h-48 sm:w-48">
                  {selected.illustration ? <SubjectIllustration code={selected.illustration} /> : <GenericSubjectIllustration icon={selected.icon} accent={selected.accent} />}
                </div>
              </div>
            </div>
            <div className="space-y-8 p-6 sm:p-8">
              <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bj-brass-soft text-bj-brass"><selected.icon className="h-5 w-5" /></span><div><h3 className="font-bold text-bj-ink">{t.aboutSubject}</h3><p className="mt-1 leading-7 text-bj-ink-2">{selectedInfo?.description[lang] || localized(selected.source.description, lang) || selected.tagline[lang]}</p></div></div>
              {selectedInfo && selectedInfo.facts[lang].length > 0 && <div>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-bj-ink"><Lightbulb className="h-5 w-5 text-bj-brass" />{t.facts}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {selectedInfo.facts[lang].map((fact, i) => (
                    <motion.div key={fact} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.3 }} className="flex items-start gap-3 rounded-2xl border border-bj-line bg-bj-surface-2 p-4">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black text-white" style={{ background: selected.cardGradient }}>{i + 1}</span>
                      <p className="text-sm leading-6 text-bj-ink-2">{fact}</p>
                    </motion.div>
                  ))}
                </div>
              </div>}
            </div>
          </motion.section>
          {selectedInfo && selected.illustration && selectedInfo.questions.length > 0 && <section>
            <h3 className="mb-1 flex items-center gap-2 text-xl font-black text-bj-ink"><Trophy className="h-5 w-5 text-bj-brass" />{t.quiz}</h3>
            <p className="mb-4 text-sm text-bj-muted">{t.quizNote}</p>
            <SubjectQuiz key={selected.key} questions={selectedInfo.questions} subjectCode={selected.illustration} lang={lang} practice />
          </section>}
          </div>
        ) : (
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#141d33] px-5 py-7 sm:px-8 sm:py-9">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
              {Array.from({ length: 46 }).map((_, i) => (
                <span key={i} className="subjects-star absolute rounded-full bg-white" style={{ width: i % 7 === 0 ? 3 : i % 4 === 0 ? 2 : 1, height: i % 7 === 0 ? 3 : i % 4 === 0 ? 2 : 1, top: `${(i * 17 + 11) % 100}%`, left: `${(i * 23 + 7) % 100}%`, opacity: 0.08 + (i % 6) * 0.07, animationDelay: `${i * 0.14}s` }} />
              ))}
              <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[#5b7bc4]/25 blur-3xl" />
              <div className="absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#C4A882]/20 blur-3xl" />
            </div>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4B78E]">Bilimjolu</p>
                <h1 className="mt-1.5 text-3xl font-black tracking-tight text-white sm:text-4xl">{t.subjects}</h1>
                <p className="mt-2 max-w-xl text-white/60">{t.subjectsIntro}</p>
              </div>
              <div className="flex items-center gap-3">
                <label className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <input value={subjectQuery} onChange={e => setSubjectQuery(e.target.value)} placeholder={t.searchSubject} className="w-48 rounded-full border border-white/15 bg-white/[0.08] py-2.5 pl-9 pr-4 text-sm text-white outline-none backdrop-blur transition-all placeholder:text-white/40 focus:w-60 focus:border-[#C4A882]/60 sm:w-56" />
                </label>
                <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-[#E8D9C1]">{visibleSubjects.length}</span>
              </div>
            </div>
            {visibleSubjects.length === 0 ? <p className="py-16 text-center font-semibold text-white/50">{t.noSubjectsFound}</p> : (
              <div key={`${lang}-${subjectQuery}`} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {visibleSubjects.map((subject, index) => <AnimatedSubjectCard key={subject.key} subject={subject} lang={lang} index={index} onOpen={() => setSelectedKey(subject.key)} />)}
              </div>
            )}
          </div>
        )}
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
