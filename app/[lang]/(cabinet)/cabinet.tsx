'use client'

import React, { useState, useEffect, useRef, createContext, useContext } from 'react'
import { useParams, useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  Home, BarChart3, Calendar, BookMarked, Trophy,
  MapPin, User, ChevronRight, Star, Zap,
  Menu, X, Bell, Sun, Moon, Globe,
  Camera, Pencil, Check, Shield, GraduationCap,
  Atom, FlaskConical, Calculator, Dna, Monitor,
  Landmark, Sigma, Languages, BookOpen, Triangle,
  CheckCircle2, Lock, Upload, Trash2, ArrowRight, Target,
} from 'lucide-react'
import AIChat from '@/app/components/AIChat'
import { BadgeIcon } from '@/components/BadgeIcon'
import { useStudentBadges } from '@/hooks/useStudentBadges'
import { pickText } from '@/lib/content'
import { LatestPosts, useUnseenPostsCount } from './posts'
import { LogoutButton } from '@/components/LogoutButton'
import RoleSwitcher from '@/app/components/RoleSwitcher'
import { fileToAvatar, sourceToAvatar } from '@/lib/avatar'

type Locale = 'ru' | 'kg' | 'en'
type NavId  = 'home' | 'lessons' | 'assignments' | 'subjects' | 'progress' | 'schedule' | 'library' |
              'news' | 'achievements' | 'about' | 'map' | 'profile' | 'settings'
type Theme  = 'dark' | 'light'

/* ══════════════════════════════════════════════════════
   THEME TOKENS
══════════════════════════════════════════════════════ */
const THEME = {
  dark: {
    bg:          '#0d0d1a',
    sidebar:     '#13131f',
    card:        'rgba(255,255,255,0.05)',
    cardBorder:  'rgba(255,255,255,0.08)',
    header:      'rgba(13,13,26,0.95)',
    text:        '#f1f5f9',
    muted:       'rgba(148,163,184,0.65)',
    navIdle:     'rgba(148,163,184,0.7)',
    navActive:   '#f1f5f9',
    navActiveBg: 'rgba(148,163,184,0.14)',
    divider:     'rgba(255,255,255,0.06)',
    input:       'rgba(255,255,255,0.07)',
    inputBorder: 'rgba(255,255,255,0.12)',
    accent:      '#94a3b8',
    accentGrad:  'linear-gradient(135deg,#334155,#475569)',
    sidebarBorder:'rgba(255,255,255,0.05)',
  },
  light: {
    bg:          '#f0f4ff',
    sidebar:     '#ffffff',
    card:        '#ffffff',
    cardBorder:  'rgba(51,65,85,0.12)',
    header:      'rgba(240,244,255,0.95)',
    text:        '#1e1b4b',
    muted:       '#64748b',
    navIdle:     '#64748b',
    navActive:   '#334155',
    navActiveBg: 'rgba(51,65,85,0.1)',
    divider:     'rgba(51,65,85,0.08)',
    input:       '#f8faff',
    inputBorder: 'rgba(51,65,85,0.2)',
    accent:      '#334155',
    accentGrad:  'linear-gradient(135deg,#334155,#475569)',
    sidebarBorder:'rgba(51,65,85,0.1)',
  },
}

/* ══════════════════════════════════════════════════════
   i18n
══════════════════════════════════════════════════════ */
const T = {
  ru: {
    appSub: 'Частная школа',
    student: 'Ученик',
    nav: {
      lessons:'Уроки и материалы', assignments:'Задания', news:'Новости', home:'Главная', subjects:'Предметы', progress:'Успеваемость', schedule:'Расписание',
      library:'Библиотека', achievements:'Достижения', about:'О школе',
      map:'Карта школы', profile:'Профиль', settings:'Настройки',
    },
    hero: { title:'Добро пожаловать в Bilimjolu!', sub:'Учись. Развивайся. Достигай большего!', cta:'Начать учиться' },
    stats: { attendance:'Успеваемость', students:'Учеников', achievements:'Достижений', events:'Мероприятий' },
    subjects:'О школе', subjectsAll:'Все предметы',
    schoolInfo: {
      director: { title: 'Наш директор', name: 'Касымбекова Гулай Толобаевна', exp: '20+ лет опыта' },
      methodology: { title: 'Наша методика', name: 'Инновационный подход', desc: 'Развитие логического мышления' },
      founded: { title: 'Год основания', year: '2010', desc: '13+ лет качественного образования' },
      achievements: { title: 'Наш девиз', text: 'Тамырыбыз — наркта', desc: 'Келечек — билимде!' },
    },
    questions:'вопросов',
    quick:{ title:'Быстрые действия', schedule:'Расписание', grades:'Оценки', library:'Библиотека', map:'Карта' },
    school:'Наша школа', address:'ул. Ауэзова, 23, Бишкек',
    motivate:'Стремись к большему!',
    xp:'XP', logout:'Выйти',
    soon:'Скоро...', soonDesc:'Этот раздел в разработке',
    profile:{
      title:'Профиль',
      name:'Имя',
      class:'Класс',
      code:'Код ученика',
      email:'Email',
      changeName:'Изменить имя',
      changePhoto:'Изменить фото',
      uploadPhoto:'Загрузить фото',
      removePhoto:'Удалить фото',
      save:'Сохранить',
      cancel:'Отмена',
      saved:'Сохранено!',
      achievements:'Достижения',
      stats:'Статистика',
      totalXP:'Всего XP',
      quizzes:'Пройдено тестов',
      streak:'Дней подряд',
      rank:'Место в рейтинге',
      editProfile:'Редактировать профиль',
    },
    badges:{ title:'Значки', earned:'Получено' },
    theme:{ dark:'Тёмная тема', light:'Светлая тема' },
    ai: {
      title: 'AI Помощник',
      subtitle: 'Bilimjolu · Gemini',
      suggestions: [
        'Расскажи о программе обучения',
        'Какие кружки и секции есть в школе?',
        'Как записаться в школу?',
        'Объясни квадратное уравнение простыми словами',
      ],
    },
  },
  kg: {
    appSub: 'Жеке мектеп',
    student: 'Окуучу',
    nav: {
      lessons:'Сабактар жана материалдар', assignments:'Тапшырмалар', news:'Жаңылыктар', home:'Башкы', subjects:'Сабактар', progress:'Жетишүүлөр', schedule:'График',
      library:'Китепкана', achievements:'Жетишкендиктер', about:'Мектеп жөнүндө',
      map:'Мектеп картасы', profile:'Профиль', settings:'Жөндөөлөр',
    },
    hero: { title:'Bilimjoluга кош келдиңиз!', sub:'Оку. Өс. Жетише бер!', cta:'Окууну баштоо' },
    stats: { attendance:'Жетишүү', students:'Окуучулар', achievements:'Жетишкендиктер', events:'Иш-чаралар' },
    subjects:'Мектеп жөнүндө', subjectsAll:'Бардык предметтер',
    schoolInfo: {
      director: { title: 'Биздин директор', name: 'Касымбекова Гулай Толобаевна', exp: '20+ жыл тажрыйба' },
      methodology: { title: 'Биздин методика', name: 'Инновациялык мамиле', desc: 'Логикалык ой жүгүртүүнү өнүктүрүү' },
      founded: { title: 'Негизделген жылы', year: '2010', desc: '13+ жыл сапаттуу билим берүү' },
      achievements: { title: 'Биздин ураан', text: 'Тамырыбыз — наркта', desc: 'Келечек — билимде!' },
    },
    questions:'суроо',
    quick:{ title:'Тез аракеттер', schedule:'График', grades:'Баалар', library:'Китепкана', map:'Карта' },
    school:'Биздин мектеп', address:'Ауэзов көч., 23, Бишкек',
    motivate:'Чоңурак максат коюңуз!',
    xp:'XP', logout:'Чыгуу',
    soon:'Жакында...', soonDesc:'Бул бөлүм иштелип жатат',
    profile:{
      title:'Профиль',
      name:'Аты',
      class:'Класс',
      code:'Окуучу коду',
      email:'Email',
      changeName:'Атын өзгөртүү',
      changePhoto:'Сүрөттү өзгөртүү',
      uploadPhoto:'Сүрөт жүктөө',
      removePhoto:'Сүрөттү жок кылуу',
      save:'Сактоо',
      cancel:'Жокко чыгаруу',
      saved:'Сакталды!',
      achievements:'Жетишкендиктер',
      stats:'Статистика',
      totalXP:'Жалпы XP',
      quizzes:'Тесттер',
      streak:'Күн катары',
      rank:'Рейтингдеги орун',
      editProfile:'Профилди өзгөртүү',
    },
    badges:{ title:'Белгилер', earned:'Алынды' },
    theme:{ dark:'Күңүрт тема', light:'Жарык тема' },
    ai: {
      title: 'AI Жардамчысы',
      subtitle: 'Bilimjolu · Gemini',
      suggestions: [
        'Окутуу программасы жөнүндө айтып бер',
        'Мектепте кандай үгүттөр жана секциялар бар?',
        'Мектепке кантип жазылууга болот?',
        'Квадраттык теңдемени жөнөкөй түшүндүр',
      ],
    },
  },
  en: {
    appSub: 'Private School',
    student: 'Student',
    nav: {
      lessons:'Lessons & materials', assignments:'Homework', news:'News', home:'Home', subjects:'Subjects', progress:'Progress', schedule:'Schedule',
      library:'Library', achievements:'Achievements', about:'About',
      map:'School Map', profile:'Profile', settings:'Settings',
    },
    hero: { title:'Welcome to Bilimjolu!', sub:'Learn. Grow. Achieve more!', cta:'Start Learning' },
    stats: { attendance:'Attendance', students:'Students', achievements:'Achievements', events:'Events' },
    subjects:'About School', subjectsAll:'All Subjects',
    schoolInfo: {
      director: { title: 'Our Director', name: 'Kasymbekova Gulay Tolobaevna', exp: '20+ years of experience' },
      methodology: { title: 'Our Methodology', name: 'Innovative Approach', desc: 'Development of logical thinking' },
      founded: { title: 'Year Founded', year: '2010', desc: '13+ years of quality education' },
      achievements: { title: 'Our Motto', text: 'Roots are honor', desc: 'Future is in knowledge!' },
    },
    questions:'questions',
    quick:{ title:'Quick Actions', schedule:'Schedule', grades:'Grades', library:'Library', map:'Map' },
    school:'Our School', address:'23 Auezov St, Bishkek',
    motivate:'Aim higher!',
    xp:'XP', logout:'Log out',
    soon:'Coming soon...', soonDesc:'This section is in development',
    profile:{
      title:'Profile',
      name:'Name',
      class:'Class',
      code:'Student code',
      email:'Email',
      changeName:'Change name',
      changePhoto:'Change photo',
      uploadPhoto:'Upload photo',
      removePhoto:'Remove photo',
      save:'Save',
      cancel:'Cancel',
      saved:'Saved!',
      achievements:'Achievements',
      stats:'Statistics',
      totalXP:'Total XP',
      quizzes:'Quizzes done',
      streak:'Day streak',
      rank:'Leaderboard rank',
      editProfile:'Edit profile',
    },
    badges:{ title:'Badges', earned:'Earned' },
    theme:{ dark:'Dark theme', light:'Light theme' },
    ai: {
      title: 'AI Assistant',
      subtitle: 'Bilimjolu · Gemini',
      suggestions: [
        'Tell me about the curriculum',
        'What clubs and activities are available?',
        'How can I enroll in the school?',
        'Explain quadratic equations in simple terms',
      ],
    },
  },
} as const

/* ══════════════════════════════════════════════════════
   SUBJECTS (10 cards, lucide icons only)
══════════════════════════════════════════════════════ */
const SUBJECTS = [
  { code:'physics',     icon:Atom,          names:{ ru:'Физика',           kg:'Физика',       en:'Physics'      }, subs:{ ru:'Законы Вселенной',  kg:'Ааламдын мыйзамдары', en:'Laws of the Universe' }, grad:'linear-gradient(145deg,#1a1a6e,#4a1a8e,#8b2fc9)', glow:'rgba(139,47,201,0.5)'   },
  { code:'chemistry',   icon:FlaskConical,  names:{ ru:'Химия',            kg:'Химия',        en:'Chemistry'    }, subs:{ ru:'Молекулы и реакции', kg:'Молекулалар',          en:'Molecules & reactions' }, grad:'linear-gradient(145deg,#0d1b4b,#1a4a7a,#1a7a4a)', glow:'rgba(26,122,74,0.5)'    },
  { code:'mathematics', icon:Calculator,    names:{ ru:'Математика',       kg:'Математика',   en:'Mathematics'  }, subs:{ ru:'Числа и логика',     kg:'Сандар жана логика',   en:'Numbers & logic'       }, grad:'linear-gradient(145deg,#1a0a5e,#3a1a9e,#6a3de8)', glow:'rgba(106,61,232,0.5)'   },
  { code:'biology',     icon:Dna,           names:{ ru:'Биология',         kg:'Биология',     en:'Biology'      }, subs:{ ru:'Живая природа',      kg:'Жандуу табият',        en:'Living nature'         }, grad:'linear-gradient(145deg,#022c22,#064e3b,#047857)', glow:'rgba(16,185,129,0.5)'   },
  { code:'informatics', icon:Monitor,       names:{ ru:'Информатика',      kg:'Информатика',  en:'Informatics'  }, subs:{ ru:'Код и технологии',   kg:'Код жана технологиялар',en:'Code & technology'    }, grad:'linear-gradient(145deg,#0c1a3a,#1e3a8a,#2563eb)', glow:'rgba(59,130,246,0.5)'   },
  { code:'history',     icon:Landmark,      names:{ ru:'История',          kg:'Тарых',        en:'History'      }, subs:{ ru:'Путешествие в прошлое',kg:'Өткөнгө саякат',      en:'Journey to the past'   }, grad:'linear-gradient(145deg,#3d1a00,#78350f,#d97706)', glow:'rgba(217,119,6,0.5)'    },
  { code:'algebra',     icon:Sigma,         names:{ ru:'Алгебра',          kg:'Алгебра',      en:'Algebra'      }, subs:{ ru:'Уравнения и функции', kg:'Теңдемелер',           en:'Equations & functions' }, grad:'linear-gradient(145deg,#1e0a4a,#4c1d95,#7c3aed)', glow:'rgba(124,58,237,0.5)'   },
  { code:'english',     icon:Languages,     names:{ ru:'Английский язык',  kg:'Англис тили',  en:'English'      }, subs:{ ru:'Язык мира',          kg:'Дүйнөнүн тили',        en:'Language of the world' }, grad:'linear-gradient(145deg,#0c2a4a,#1d4ed8,#3b82f6)', glow:'rgba(96,165,250,0.5)'   },
  { code:'kyrgyz',      icon:BookOpen,      names:{ ru:'Кыргыз тили',      kg:'Кыргыз тили',  en:'Kyrgyz'       }, subs:{ ru:'Язык и культура',    kg:'Тил жана маданият',    en:'Language & culture'    }, grad:'linear-gradient(145deg,#4a0a0a,#991b1b,#dc2626)', glow:'rgba(239,68,68,0.5)'    },
  { code:'geometry',    icon:Triangle,      names:{ ru:'Геометрия',        kg:'Геометрия',    en:'Geometry'     }, subs:{ ru:'Фигуры и теоремы',  kg:'Фигуралар жана теоремалар',en:'Shapes & theorems'  }, grad:'linear-gradient(145deg,#0a1a3a,#0369a1,#0ea5e9)', glow:'rgba(14,165,233,0.5)'   },
]

/* ══════════════════════════════════════════════════════
   BADGES
══════════════════════════════════════════════════════ */
// Badges now come from the admin panel (see useStudentBadges)

/* ══════════════════════════════════════════════════════
   LANGUAGE BUTTON
══════════════════════════════════════════════════════ */
function LangButton({ current, th }: { current: Locale; th: typeof THEME['dark'] }) {
  const router = useRouter()
  const langs: Locale[] = ['ru', 'kg', 'en']
  const next = langs[(langs.indexOf(current) + 1) % langs.length]
  return (
    <button
      onClick={() => router.push(`/${next}`)}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all hover:scale-105"
      style={{ background: th.navActiveBg, color: th.navActive, border: `1px solid ${th.cardBorder}` }}
    >
      <Globe className="w-3.5 h-3.5"/>
      {current.toUpperCase()}
    </button>
  )
}

/* ══════════════════════════════════════════════════════
   THEME TOGGLE
══════════════════════════════════════════════════════ */
function ThemeToggle({ theme, onToggle, th }: { theme: Theme; onToggle: () => void; th: typeof THEME['dark'] }) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:scale-105"
      style={{ background: th.card, color: th.muted, border: `1px solid ${th.cardBorder}` }}
      aria-label="Toggle theme"
    >
      {theme === 'dark'
        ? <Sun className="w-4 h-4 text-yellow-400"/>
        : <Moon className="w-4 h-4" style={{ color: th.accent }}/>
      }
    </button>
  )
}

/* ══════════════════════════════════════════════════════
/* ══════════════════════════════════════════════════════
   AI MODAL
══════════════════════════════════════════════════════ */
function AIChatModal({ lang, onClose, th }: { lang: Locale; onClose: () => void; th: typeof THEME['dark'] }) {
  const t = T[lang].ai
  const [inputValue, setInputValue] = useState('')
  
  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion)
    // Focus on input after selecting suggestion
    setTimeout(() => {
      const input = document.querySelector('[data-ai-input]') as HTMLInputElement
      if (input) input.focus()
    }, 100)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative z-10 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: th.sidebar, border: `1px solid ${th.cardBorder}` }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: `1px solid ${th.divider}` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: th.accentGrad }}>
              <Star className="w-5 h-5 text-white fill-white"/>
            </div>
            <div>
              <div className="text-base font-black" style={{ color: th.text }}>{t.title}</div>
              <div className="text-xs" style={{ color: th.muted }}>{t.subtitle}</div>
            </div>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10">
            <X className="w-5 h-5" style={{ color: th.muted }}/>
          </button>
        </div>

        {/* Quick suggestions */}
        <div className="px-6 py-4" style={{ borderBottom: `1px solid ${th.divider}` }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {t.suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-left px-4 py-3 rounded-xl text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ 
                  background: th.card,
                  color: th.text,
                  border: `1px solid ${th.cardBorder}`
                }}>
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        {/* Chat content */}
        <div style={{ height: 450 }}>
          <AIChat locale={lang} />
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   FULL-SCREEN PROFILE VIEW
══════════════════════════════════════════════════════ */
export function ProfileView({
  lang, th, xp,
}: { lang: Locale; th: typeof THEME['dark']; xp: number }) {
  const tp = T[lang].profile
  const { studentName: name, className, studentCode: studentId, saveDisplayName, avatar, saveAvatar } = useCabinet()
  const [editName,   setEditName]   = useState(false)
  const [nameInput,  setNameInput]  = useState(name)
  const [savedMsg,   setSavedMsg]   = useState(false)
  const [profileError, setProfileError] = useState('')
  const [savingPhoto, setSavingPhoto] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  /* Initials from name */
  const initials = name ? name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() : '?'

  function saveName() {
    const trimmed = nameInput.trim()
    if (!trimmed) return
    setProfileError('')
    void saveDisplayName(trimmed).then(() => {
      setEditName(false)
      setSavedMsg(true)
      setTimeout(() => setSavedMsg(false), 2000)
    }).catch(error => setProfileError(error instanceof Error ? error.message : 'Не удалось сохранить имя'))
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) void changePhoto(() => fileToAvatar(file))
  }

  async function changePhoto(prepare: () => Promise<string | null>) {
    setSavingPhoto(true); setProfileError('')
    try { await saveAvatar(await prepare()) }
    catch (error) { setProfileError(error instanceof Error ? error.message : 'Не удалось сохранить фото') }
    finally { setSavingPhoto(false) }
  }

  function removePhoto() { void changePhoto(async () => null) }

  return (
    <div className="min-h-full pb-10">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl mb-6"
        style={{ background: 'linear-gradient(135deg,#0f172a,#1e293b,#334155)', minHeight: 180 }}>
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'28px 28px' }}/>
        {/* Decorative circles */}
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/[0.04] pointer-events-none"/>
        <div className="absolute -left-10  bottom-0  w-40 h-40 rounded-full bg-white/[0.03] pointer-events-none"/>

        {/* Avatar — centred */}
        <div className="relative z-10 flex flex-col items-center pt-10 pb-16">
          {/* Avatar wrapper */}
          <div className="relative">
            <div className="w-28 h-28 rounded-2xl overflow-hidden shadow-2xl ring-4 ring-white/20 flex items-center justify-center"
              style={{ background: avatar ? 'transparent' : 'linear-gradient(135deg,#334155,#475569)' }}>
              {avatar
                ? <img src={avatar} alt="avatar" className="w-full h-full object-cover"/>
                : <span className="text-3xl font-black text-white select-none">{initials}</span>
              }
            </div>
            {/* Camera overlay */}
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl flex items-center justify-center shadow-lg transition-all hover:scale-110"
              style={{ background:'linear-gradient(135deg,#334155,#475569)' }}
              aria-label={tp.changePhoto}
            >
              <Camera className="w-4 h-4 text-white"/>
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto}/>
          </div>

          {/* Name & class */}
          <div className="mt-4 text-center">
            {editName ? (
              <div className="flex items-center gap-2">
                <input
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveName()}
                  autoFocus
                  className="text-lg font-black text-center rounded-xl px-3 py-1 outline-none"
                  style={{ background:'rgba(255,255,255,0.15)', color:'white', border:'1px solid rgba(255,255,255,0.3)', width: 220 }}
                />
                <button onClick={saveName}
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-green-500/80 hover:bg-green-500">
                  <Check className="w-4 h-4 text-white"/>
                </button>
                <button onClick={() => { setEditName(false); setNameInput(name) }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/15 hover:bg-white/25">
                  <X className="w-4 h-4 text-white"/>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-white">{name}</span>
                <button onClick={() => { setEditName(true); setNameInput(name) }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors"
                  aria-label={tp.changeName}>
                  <Pencil className="w-3.5 h-3.5 text-white/70"/>
                </button>
              </div>
            )}
            <div className="text-white/55 text-sm mt-1">
              {className && studentId ? `${className} класс · ${studentId}` : ''}
            </div>
          </div>

          {/* Saved toast */}
          {savedMsg && (
            <div className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-green-500/20 text-green-300 border border-green-500/30">
              <Check className="w-3 h-3"/> {tp.saved}
            </div>
          )}
          {profileError && <p role="alert" className="mt-2 text-sm text-red-300">{profileError}</p>}
        </div>
      </div>

      {/* Photo action buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={savingPhoto}
          className="flex-1 disabled:opacity-60 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
          style={{ background: th.accentGrad, color:'white' }}>
          <Upload className="w-4 h-4"/> {tp.uploadPhoto}
        </button>
        {avatar && (
          <button
            onClick={removePhoto}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
            style={{ background:'rgba(239,68,68,0.15)', color:'#f87171', border:'1px solid rgba(239,68,68,0.25)' }}>
            <Trash2 className="w-4 h-4"/> {tp.removePhoto}
          </button>
        )}
      </div>

      {/* Verified profile statistic */}
      <h3 className="text-sm font-black mb-3" style={{ color: th.text }}>{tp.stats}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon:Star, val: `${xp}`, label: tp.totalXP, color:'#f59e0b' },
        ].map(({ icon:Icon, val, label, color }) => (
          <div key={label} className="flex flex-col items-center gap-1 p-4 rounded-2xl"
            style={{ background: th.card, border: `1px solid ${th.cardBorder}` }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-1"
              style={{ background:`${color}18` }}>
              <Icon className="w-5 h-5" style={{ color }}/>
            </div>
            <div className="text-xl font-black" style={{ color: th.text }}>{val}</div>
            <div className="text-xs text-center" style={{ color: th.muted }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Info fields */}
      <div className="rounded-2xl overflow-hidden mb-6"
        style={{ background: th.card, border: `1px solid ${th.cardBorder}` }}>
        {[
          { icon:User,         label: tp.name,  val: name || '-'        },
          { icon:GraduationCap,label: tp.class, val: className || '-'        },
          { icon:Shield,       label: tp.code,  val: studentId || '-'   },
        ].map(({ icon:Icon, label, val }, i, arr) => (
          <div key={label}
            className="flex items-center gap-4 px-5 py-4"
            style={{ borderBottom: i < arr.length-1 ? `1px solid ${th.divider}` : 'none' }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: th.navActiveBg }}>
              <Icon className="w-4 h-4" style={{ color: th.accent }}/>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs" style={{ color: th.muted }}>{label}</div>
              <div className="text-sm font-bold truncate" style={{ color: th.text }}>{val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <BadgesGrid lang={lang} th={th}/>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   BADGES — created and awarded in the admin panel
══════════════════════════════════════════════════════ */
function BadgesGrid({ lang, th }: { lang: Locale; th: typeof THEME['dark'] }) {
  const tb = T[lang].badges
  const { badges, loading: badgesLoading } = useStudentBadges()
  return (
    <>
      <h3 className="text-sm font-black mb-3" style={{ color: th.text }}>{tb.title}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {!badgesLoading && badges.length === 0 && (
          <div className="col-span-full text-xs py-6 text-center rounded-2xl" style={{ color: th.muted, background: th.card, border: `1px solid ${th.cardBorder}` }}>
            {lang === 'kg' ? 'Белгилер азырынча жок' : lang === 'en' ? 'No badges yet' : 'Значков пока нет'}
          </div>
        )}
        {badges.map(({ id, icon, color, name:bname, description, earned }) => (
          <div key={id} title={pickText(description, lang) || undefined}
            className="flex items-center gap-3 p-4 rounded-2xl transition-all"
            style={{
              background: th.card,
              border: `1px solid ${earned ? `${th.accent}30` : th.cardBorder}`,
              opacity: earned ? 1 : 0.5,
            }}>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: earned ? color : th.navActiveBg }}>
              <BadgeIcon icon={icon} className="w-5 h-5" style={{ color: earned ? 'white' : th.muted }}/>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black truncate" style={{ color: th.text }}>{pickText(bname, lang)}</div>
              {earned && (
                <div className="flex items-center gap-1 text-[10px] mt-0.5" style={{ color:'#10b981' }}>
                  <Check className="w-3 h-3"/> {tb.earned}
                </div>
              )}
              {!earned && (
                <div className="flex items-center gap-1 text-[10px] mt-0.5" style={{ color: th.muted }}>
                  <Lock className="w-3 h-3"/>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export function AchievementsView({ lang, th }: { lang: Locale; th: typeof THEME['dark'] }) {
  return (
    <div>
      <h1 className="text-2xl font-black mb-6" style={{ color: th.text }}>{T[lang].nav.achievements}</h1>
      <BadgesGrid lang={lang} th={th}/>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   HOME VIEW
══════════════════════════════════════════════════════ */
export function HomeView({ lang, th, xp }: { lang: Locale; th: typeof THEME['dark']; xp: number }) {
  const t = T[lang]

  return (
    <div className="space-y-5">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl px-7 py-8 flex items-center justify-between gap-6"
        style={{ background:'linear-gradient(135deg,#f59e0b,#f97316,#fb923c)' }}>
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">{t.hero.title}</h1>
          <p className="text-white/60 text-sm mt-1 mb-4">{t.hero.sub}</p>
          <Link href={`/${lang}/subjects`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-105"
            style={{ background:'rgba(255,255,255,0.18)', backdropFilter:'blur(8px)' }}>
            {t.hero.cta} <ArrowRight className="w-4 h-4"/>
          </Link>
        </div>
        <div className="hidden sm:flex flex-col items-center gap-3 relative z-10 flex-shrink-0">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl ring-2 ring-white/20"
            style={{ background:'linear-gradient(135deg,#334155,#475569)' }}>
            <GraduationCap className="w-8 h-8 text-white"/>
          </div>
          <div className="text-xs font-bold text-white/60">{xp} {t.xp}</div>
        </div>
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'28px 28px' }}/>
      </div>

      {/* School Info Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-1 h-6 rounded-full mr-2" style={{ background:'linear-gradient(to bottom,#334155,#475569)'}}/>
            <h2 className="text-base font-black" style={{ color:th.text }}>{t.subjects}</h2>
          </div>
          <Link href={`/${lang}/about`}
            className="text-xs font-semibold transition-colors hover:opacity-70"
            style={{ color: th.accent }}>
            {lang === 'kg' ? 'Көбүрөөк окуу' : lang === 'en' ? 'Learn more' : 'Узнать больше'} →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Director Card */}
          <Link href={`/${lang}/about`}
            className="group relative overflow-hidden rounded-2xl cursor-pointer block p-6"
            style={{ 
              background:'linear-gradient(135deg,#667eea,#764ba2)',
              transition:'transform 0.25s cubic-bezier(0.16,1,0.3,1)',
            }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.transform='translateY(-3px)'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.transform='translateY(0)'}
          >
            <div className="absolute inset-0 opacity-[0.08] pointer-events-none"
              style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'20px 20px' }}/>
            
            <User className="absolute right-4 top-4 h-12 w-12 text-white/20" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <User className="w-5 h-5 text-white"/>
                <span className="text-xs font-bold text-white/70">{t.schoolInfo.director.title}</span>
              </div>
              <h3 className="text-lg font-black text-white mb-1">{t.schoolInfo.director.name}</h3>
              <p className="text-white/80 text-sm">{t.schoolInfo.director.exp}</p>
            </div>
          </Link>

          {/* Methodology Card */}
          <Link href={`/${lang}/about`}
            className="group relative overflow-hidden rounded-2xl cursor-pointer block p-6"
            style={{ 
              background:'linear-gradient(135deg,#4facfe,#00f2fe)',
              transition:'transform 0.25s cubic-bezier(0.16,1,0.3,1)',
            }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.transform='translateY(-3px)'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.transform='translateY(0)'}
          >
            <div className="absolute inset-0 opacity-[0.08] pointer-events-none"
              style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'20px 20px' }}/>
            
            <Target className="absolute right-4 top-4 h-12 w-12 text-white/20" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-white"/>
                <span className="text-xs font-bold text-white/70">{t.schoolInfo.methodology.title}</span>
              </div>
              <h3 className="text-lg font-black text-white mb-1">{t.schoolInfo.methodology.name}</h3>
              <p className="text-white/80 text-sm">{t.schoolInfo.methodology.desc}</p>
            </div>
          </Link>

          {/* Founded Card */}
          <Link href={`/${lang}/about`}
            className="group relative overflow-hidden rounded-2xl cursor-pointer block p-6"
            style={{ 
              background:'linear-gradient(135deg,#f093fb,#f5576c)',
              transition:'transform 0.25s cubic-bezier(0.16,1,0.3,1)',
            }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.transform='translateY(-3px)'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.transform='translateY(0)'}
          >
            <div className="absolute inset-0 opacity-[0.08] pointer-events-none"
              style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'20px 20px' }}/>
            
            <Calendar className="absolute right-4 top-4 h-12 w-12 text-white/20" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-5 h-5 text-white"/>
                <span className="text-xs font-bold text-white/70">{t.schoolInfo.founded.title}</span>
              </div>
              <h3 className="text-lg font-black text-white mb-1">{t.schoolInfo.founded.year}</h3>
              <p className="text-white/80 text-sm">{t.schoolInfo.founded.desc}</p>
            </div>
          </Link>

          {/* Achievements Card */}
          <Link href={`/${lang}/about`}
            className="group relative overflow-hidden rounded-2xl cursor-pointer block p-6"
            style={{ 
              background:'linear-gradient(135deg,#43e97b,#38f9d7)',
              transition:'transform 0.25s cubic-bezier(0.16,1,0.3,1)',
            }}
            onMouseEnter={e=>(e.currentTarget as HTMLElement).style.transform='translateY(-3px)'}
            onMouseLeave={e=>(e.currentTarget as HTMLElement).style.transform='translateY(0)'}
          >
            <div className="absolute inset-0 opacity-[0.08] pointer-events-none"
              style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'20px 20px' }}/>
            
            <Trophy className="absolute right-4 top-4 h-12 w-12 text-white/20" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-5 h-5 text-white"/>
                <span className="text-xs font-bold text-white/70">{t.schoolInfo.achievements.title}</span>
              </div>
              <h3 className="text-lg font-black text-white mb-1">{t.schoolInfo.achievements.text}</h3>
              <p className="text-white/80 text-sm">{t.schoolInfo.achievements.desc}</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Announcements / news / events from the admin panel */}
      <LatestPosts lang={lang} th={th}/>
    </div>
  )
}

export type CabinetTheme = typeof THEME['dark']

/* ══════════════════════════════════════════════════════
   CABINET CONTEXT — shared by every page inside the shell
══════════════════════════════════════════════════════ */
type CabinetCtx = { lang: Locale; th: typeof THEME['dark']; xp: number; studentName: string; className: string; studentCode: string; availableRoles: Array<'student' | 'teacher' | 'guest'>; saveDisplayName: (name: string) => Promise<void>; avatar: string | null; saveAvatar: (avatar: string | null) => Promise<void> }
const CabinetContext = createContext<CabinetCtx | null>(null)

export function useCabinet(): CabinetCtx {
  const ctx = useContext(CabinetContext)
  if (!ctx) throw new Error('useCabinet must be used inside CabinetShell')
  return ctx
}

/** Which sidebar item is active for the current URL */
function navIdFromPath(pathname: string, lang: string): NavId {
  const rest = pathname.replace(new RegExp(`^/${lang}`), '').split('/')[1] ?? ''
  const ids: NavId[] = ['lessons', 'assignments', 'subjects', 'progress', 'schedule', 'library', 'news', 'achievements', 'about', 'map', 'profile']
  return (ids as string[]).includes(rest) ? (rest as NavId) : 'home'
}

/* ══════════════════════════════════════════════════════
   CABINET SHELL — sidebar + header stay on every page
══════════════════════════════════════════════════════ */
export function CabinetShell({ children }: { children: React.ReactNode }) {
  const params   = useParams()
  const pathname = usePathname()
  const lang     = ((params?.lang as string) ?? 'ru') as Locale
  const t        = T[lang] ?? T.ru

  const active = navIdFromPath(pathname ?? '', lang)
  const unseen = useUnseenPostsCount()
  const [sideOpen, setSideOpen] = useState(false)
  const [xp,       setXp]       = useState(0)
  const [aiOpen,   setAiOpen]   = useState(false)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const [messages, setMessages] = useState<Array<{ 
    id: string; 
    subject: string; 
    content: string; 
    isRead: boolean; 
    sentAt?: string;
  }>>([])
  const [theme,    setTheme]    = useState<Theme>('dark')
  const [userName, setUserName] = useState('Ученик')
  const [studentName, setStudentName] = useState('')
  const [className, setClassName] = useState('')
  const [studentCode, setStudentCode] = useState('')
  const [availableRoles, setAvailableRoles] = useState<Array<'student' | 'teacher' | 'guest'>>(['student', 'guest'])
  const [userAvatar, setUserAvatar] = useState<string | null>(null)

  const th = THEME[theme]

  // Close the mobile drawer when the page changes
  const [prevPath, setPrevPath] = useState(pathname)
  if (pathname !== prevPath) {
    setPrevPath(pathname)
    setSideOpen(false)
  }

  // One photo for the header and the profile page, stored with the student
  const saveAvatar = async (avatar: string | null) => {
    const response = await fetch('/api/student/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ avatar }) })
    const result = await response.json().catch(() => ({}))
    if (!response.ok || !result.success) throw new Error(result.message || 'Не удалось сохранить фото')
    setUserAvatar(avatar)
  }

  // Load student profile from API
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch('/api/student/profile')
        if (res.ok) {
          const data = await res.json()
          if (data.success) {
            setUserName(data.name || 'Ученик')
            setStudentName(data.accountName || data.name || 'Ученик')
            setClassName(data.className || '')
            setStudentCode(data.studentCode || '')
            setXp(data.xp || 0)  // ✅ XP теперь приходит из experiencePoints в базе
            setUserAvatar(data.avatar)
            // Photos used to live only in this browser: move one to the profile, once.
            const old = localStorage.getItem('bilim_avatar')
            if (old) {
              localStorage.removeItem('bilim_avatar')
              if (!data.avatar) void sourceToAvatar(old).then(saveAvatar).catch(() => { /* the student can upload it again */ })
            }
          }
        } else {
          // Log error for debugging
          const errorData = await res.json().catch(() => ({ message: 'Unknown error' }))
          console.error('Profile load failed:', res.status, errorData)
          
          // Set default values if profile not found
          setUserName('Ученик')
          setXp(0)
        }
      } catch (err) {
        console.error('Failed to load profile:', err)
        // Set default values on error
        setUserName('Ученик')
        setXp(0)
      }

      // Load theme from localStorage
      const savedTheme = (localStorage.getItem('bilim_theme') ?? 'dark') as Theme
      setTheme(savedTheme)
    }

    loadProfile()
  }, [])

  useEffect(() => {
    fetch('/api/user/roles', { cache: 'no-store' })
      .then(response => response.json())
      .then(data => {
        if (!data.success) return
        const roles: Array<'student' | 'teacher' | 'guest'> = []
        if (data.roles.includes('student') && data.isStudent) roles.push('student')
        if (data.roles.includes('teacher')) roles.push('teacher')
        roles.push('guest')
        setAvailableRoles(roles)
      })
      .catch(error => console.error('Could not load available roles:', error))
  }, [])

  useEffect(() => {
    const updateXPFromQuiz = (event: Event) => {
      const xp = (event as CustomEvent<number>).detail
      if (Number.isInteger(xp) && xp >= 0) setXp(xp)
    }
    window.addEventListener('bilim:xp-updated', updateXPFromQuiz)
    return () => window.removeEventListener('bilim:xp-updated', updateXPFromQuiz)
  }, [])

  // Load messages from API
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const res = await fetch('/api/student/messages')
        if (res.ok) {
          const data = await res.json()
          if (data.success) {
            setMessages(data.messages || [])
          }
        }
      } catch (err) {
        console.error('Failed to load messages:', err)
      }
    }

    loadMessages()
    // Poll for new messages every 30 seconds
    const interval = setInterval(loadMessages, 30000)
    return () => clearInterval(interval)
  }, [])

  // Mark message as read
  const markMessageAsRead = async (messageId: string) => {
    try {
      const res = await fetch('/api/student/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId })
      })
      
      if (res.ok) {
        // Update local state
        setMessages(prev => prev.map(m => 
          m.id === messageId ? { ...m, isRead: true } : m
        ))
      }
    } catch (err) {
      console.error('Failed to mark message as read:', err)
    }
  }

  // Update XP in database when it changes
  const saveDisplayName = async (name: string) => {
    const response = await fetch('/api/student/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) })
    const result = await response.json()
    if (!response.ok || !result.success) throw new Error(result.message || 'Не удалось сохранить имя')
    setStudentName(result.name)
    setUserName(result.name)
  }

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('bilim_theme', next)
  }

  const NAV: { id: NavId; icon: React.ElementType; label: string }[] = [
    { id:'home',         icon:Home,        label:t.nav.home         },
    { id:'subjects',     icon:BookOpen,    label:t.nav.subjects     },
    { id:'lessons',      icon:BookMarked,  label:t.nav.lessons      },
    { id:'assignments',  icon:CheckCircle2,label:t.nav.assignments  },
    { id:'progress',     icon:BarChart3,   label:t.nav.progress     },
    { id:'schedule',     icon:Calendar,    label:t.nav.schedule     },
    { id:'library',      icon:BookMarked,  label:t.nav.library      },
    { id:'news',         icon:Bell,        label:t.nav.news         },
    { id:'achievements', icon:Trophy,      label:t.nav.achievements },
    { id:'about',        icon:Shield,      label:t.nav.about        },
    { id:'map',          icon:MapPin,      label:t.nav.map          },
    { id:'profile',      icon:User,        label:t.nav.profile      },
  ]

  /* ── Sidebar component ── */
  const SidebarContent = () => (
    <div className="h-full flex flex-col"
      style={{ background: th.sidebar, borderRight: `1px solid ${th.sidebarBorder}` }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5"
        style={{ borderBottom: `1px solid ${th.divider}` }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden bg-white shadow-md flex-shrink-0">
          <img src="/bilimjolu-logo.svg" alt="Bilimjolu" className="w-full h-full object-cover"/>
        </div>
        <div>
          <div className="text-sm font-black" style={{ color: th.text }}>Bilimjolu</div>
          <div className="text-[9px] font-semibold tracking-widest uppercase" style={{ color: th.muted }}>{t.appSub}</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ id, icon:Icon, label }) => {
            const route = id === 'home' ? `/${lang}` : `/${lang}/${id}`
            return (
              <Link
                key={id}
                href={route}
                onClick={() => setSideOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 text-left"
                style={active === id
                  ? { background: th.navActiveBg, color: th.navActive, border:`1px solid ${th.cardBorder}` }
                  : { color: th.navIdle, background:'transparent', border:'1px solid transparent' }}
              >
                <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2}/>
                {label}
              </Link>
            )
        })}
      </nav>

      {/* Motivate strip */}
      <div className="mx-3 mb-3 rounded-2xl p-4 relative overflow-hidden"
        style={{ background: th.accentGrad }}>
        <div className="mb-1">
          <Trophy className="w-6 h-6 text-white/80"/>
        </div>
        <div className="text-xs font-black text-white leading-snug">{t.motivate}</div>
        <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/[0.06] pointer-events-none"/>
      </div>

      {/* Bottom controls */}
      <div className="px-3 pb-4 space-y-2">
        <div className="flex gap-2">
          <div className="flex-1"><LangButton current={lang} th={th}/></div>
          <ThemeToggle theme={theme} onToggle={toggleTheme} th={th}/>
        </div>
        {/* School address */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: th.navActiveBg }}>
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: th.accent }}/>
          <div className="min-w-0">
            <div className="text-[10px] font-black truncate" style={{ color: th.navActive }}>{t.school}</div>
            <div className="text-[9px] truncate" style={{ color: th.muted }}>{t.address}</div>
          </div>
        </div>
        <LogoutButton label={t.logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors text-left hover:opacity-80 disabled:opacity-60"
          style={{ color: th.navIdle }}/>
      </div>
    </div>
  )

  /* ── Render ── */
  return (
    <>
      <div
        className="flex min-h-screen"
        style={{ background: th.bg, color: th.text, fontFamily:'var(--font-geist-sans,system-ui,sans-serif)', transition:'background 0.3s ease, color 0.3s ease' }}
      >
        {/* Mobile overlay */}
        {sideOpen && (
          <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSideOpen(false)}/>
        )}

        {/* Sidebar — desktop */}
        <div className="hidden lg:block w-[220px] min-w-[220px] h-screen sticky top-0">
          {SidebarContent()}
        </div>

        {/* Sidebar — mobile drawer */}
        <div className={`fixed inset-y-0 left-0 z-50 w-64 lg:hidden transition-transform duration-300 ${sideOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {SidebarContent()}
        </div>

        {/* Main column */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* Header */}
          <header className="sticky top-0 z-30 flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-5"
            style={{ background: th.header, backdropFilter:'blur(16px)', borderBottom:`1px solid ${th.divider}`, transition:'background 0.3s ease' }}>

            <button className="lg:hidden p-2 rounded-xl transition-colors hover:bg-white/5"
              style={{ color: th.muted }} onClick={() => setSideOpen(!sideOpen)}>
              {sideOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
            </button>

            {/* Logo mobile */}
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg overflow-hidden bg-white shadow-sm flex-shrink-0">
                <img src="/bilimjolu-logo.svg" alt="Bilimjolu" className="w-full h-full object-cover"/>
              </div>
              <span className="text-sm font-black" style={{ color: th.text }}>Bilimjolu</span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <RoleSwitcher currentRole="student" availableRoles={availableRoles} lang={lang} />
              {/* Messages button */}
              <button
                onClick={() => setMessagesOpen(true)}
                className="relative p-2 rounded-xl transition-colors hover:bg-white/5"
                style={{ color: th.muted }}
                aria-label="Сообщения"
              >
                <Bell className="w-5 h-5"/>
                {messages.filter(m => !m.isRead).length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {messages.filter(m => !m.isRead).length}
                  </span>
                )}
              </button>

              {/* XP */}
              <div className="hidden sm:flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-black"
                style={{ background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'#1c1917' }}>
                <Star className="w-3.5 h-3.5"/> {xp} {t.xp}
              </div>

              {/* Avatar button */}
              <Link href={`/${lang}/profile`}
                aria-label={t.nav.profile} className="flex items-center gap-2 px-1 sm:px-3 py-1.5 rounded-xl transition-colors hover:bg-black/5">
                <AvatarThumb th={th} avatar={userAvatar} name={userName}/>
                <div className="hidden sm:block text-left">
                  <div className="max-w-40 truncate text-xs font-black lg:max-w-64" style={{ color: th.text }}>
                    {userName}
                  </div>
                  <div className="text-[9px]" style={{ color: th.muted }}>{t.student}</div>
                </div>
              </Link>
            </div>
          </header>

          {/* Content — the current page */}
          <main className="flex-1 min-w-0">
            <CabinetContext.Provider value={{ lang, th, xp, studentName, className, studentCode, availableRoles, saveDisplayName, avatar: userAvatar, saveAvatar }}>
              {children}
            </CabinetContext.Provider>
          </main>
        </div>
      </div>

      {/* AI Chat Modal */}
      {aiOpen && <AIChatModal lang={lang} onClose={() => setAiOpen(false)} th={th}/>}
      
      {/* Messages Modal */}
      {messagesOpen && (
        <MessagesModal 
          messages={messages}
          onClose={() => setMessagesOpen(false)}
          onMarkRead={markMessageAsRead}
          th={th}
          lang={lang}
        />
      )}
    </>
  )
}

/* ══════════════════════════════════════════════════════
   MESSAGES MODAL
══════════════════════════════════════════════════════ */
function MessagesModal({ 
  messages, 
  onClose, 
  onMarkRead, 
  th, 
  lang 
}: { 
  messages: { id: string; subject: string; content: string; isRead: boolean; sentAt?: string }[]
  onClose: () => void
  onMarkRead: (id: string) => void
  th: typeof THEME['dark']
  lang: Locale
}) {
  const sortedMessages = [...messages].sort((a, b) => {
    // Unread first
    if (!a.isRead && b.isRead) return -1
    if (a.isRead && !b.isRead) return 1
    // Then by date (newest first)
    const dateA = a.sentAt ? new Date(a.sentAt).getTime() : 0
    const dateB = b.sentAt ? new Date(b.sentAt).getTime() : 0
    return dateB - dateA
  })

  const getText = () => {
    if (lang === 'kg') {
      return {
        title: 'Билдирүүлөр',
        noMessages: 'Билдирүүлөр жок',
        from: 'Администратордон',
        markRead: 'Окулган',
        unread: 'окулган эмес'
      }
    }
    return {
      title: 'Сообщения',
      noMessages: 'Нет сообщений',
      from: 'От администратора',
      markRead: 'Прочитано',
      unread: 'непрочитанных'
    }
  }

  const t = getText()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: th.sidebar, border: `1px solid ${th.cardBorder}`, maxHeight: '80vh' }}
        onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: `1px solid ${th.divider}` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: th.accentGrad }}>
              <Bell className="w-5 h-5 text-white"/>
            </div>
            <div>
              <div className="text-lg font-black" style={{ color: th.text }}>{t.title}</div>
              <div className="text-xs" style={{ color: th.muted }}>
                {messages.filter(m => !m.isRead).length} {t.unread}
              </div>
            </div>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10">
            <X className="w-5 h-5" style={{ color: th.muted }}/>
          </button>
        </div>

        {/* Messages list */}
        <div className="overflow-y-auto p-4 space-y-3" style={{ maxHeight: 'calc(80vh - 80px)' }}>
          {sortedMessages.length === 0 ? (
            <div className="text-center py-16" style={{ color: th.muted }}>
              <Bell className="w-12 h-12 mx-auto mb-3 opacity-30"/>
              <p className="text-sm font-semibold">{t.noMessages}</p>
            </div>
          ) : (
            sortedMessages.map(msg => (
              <div key={msg.id}
                className="rounded-xl p-4 transition-all cursor-pointer hover:scale-[1.01]"
                style={{ 
                  background: msg.isRead ? th.card : th.navActiveBg,
                  border: `1px solid ${msg.isRead ? th.cardBorder : th.accent}`,
                  opacity: msg.isRead ? 0.7 : 1
                }}
                onClick={() => !msg.isRead && onMarkRead(msg.id)}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {!msg.isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"/>
                      )}
                      <h3 className="font-bold text-sm" style={{ color: th.text }}>
                        {msg.subject}
                      </h3>
                    </div>
                    <p className="text-xs" style={{ color: th.muted }}>{t.from}</p>
                  </div>
                  {msg.sentAt && (
                    <span className="text-xs whitespace-nowrap" style={{ color: th.muted }}>
                      {new Date(msg.sentAt).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: th.text }}>
                  {msg.content}
                </p>
                {msg.isRead && (
                  <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: th.muted }}>
                    <CheckCircle2 className="w-3.5 h-3.5"/>
                    {t.markRead}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Small avatar thumbnail ── */
function AvatarThumb({ th, avatar, name }: { th: typeof THEME['dark']; avatar: string | null; name: string }) {
  const safeName = name || 'Ученик'
  const initials = safeName.split(' ').filter(w => w).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase() || 'У'

  return (
    <div className="w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center text-xs font-black text-white flex-shrink-0"
      style={{ background: avatar ? 'transparent' : th.accentGrad }}>
      {avatar
        ? <img src={avatar} alt="avatar" className="w-full h-full object-cover"/>
        : <span>{initials}</span>
      }
    </div>
  )
}
