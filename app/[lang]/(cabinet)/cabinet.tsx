'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Home, BarChart3, Calendar, BookMarked, Trophy,
  MapPin, User, Settings, ChevronRight, Star, Zap,
  LogOut, Menu, X, Bell, Sun, Moon, Globe,
  Camera, Pencil, Check, Shield, GraduationCap,
  Atom, FlaskConical, Calculator, Dna, Monitor,
  Landmark, Sigma, Languages, BookOpen, Triangle,
  CheckCircle2, Lock, Upload, Trash2, ArrowRight,
} from 'lucide-react'
import AIChat from '@/app/components/AIChat'
import SchoolMapSection from '@/app/components/SchoolMap'

type Locale = 'ru' | 'kg' | 'en'
type NavId  = 'home' | 'subjects' | 'progress' | 'schedule' | 'library' |
              'achievements' | 'map' | 'profile' | 'settings'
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
    navActive:   '#a78bfa',
    navActiveBg: 'rgba(79,70,229,0.2)',
    divider:     'rgba(255,255,255,0.06)',
    input:       'rgba(255,255,255,0.07)',
    inputBorder: 'rgba(255,255,255,0.12)',
    accent:      '#7c3aed',
    accentGrad:  'linear-gradient(135deg,#4f46e5,#7c3aed)',
    sidebarBorder:'rgba(255,255,255,0.05)',
  },
  light: {
    bg:          '#f0f4ff',
    sidebar:     '#ffffff',
    card:        '#ffffff',
    cardBorder:  'rgba(79,70,229,0.12)',
    header:      'rgba(240,244,255,0.95)',
    text:        '#1e1b4b',
    muted:       '#64748b',
    navIdle:     '#64748b',
    navActive:   '#4f46e5',
    navActiveBg: 'rgba(79,70,229,0.1)',
    divider:     'rgba(79,70,229,0.08)',
    input:       '#f8faff',
    inputBorder: 'rgba(79,70,229,0.2)',
    accent:      '#4f46e5',
    accentGrad:  'linear-gradient(135deg,#4f46e5,#7c3aed)',
    sidebarBorder:'rgba(79,70,229,0.1)',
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
      home:'Главная', subjects:'Предметы', progress:'Успеваемость', schedule:'Расписание',
      library:'Библиотека', achievements:'Достижения',
      map:'Карта школы', profile:'Профиль', settings:'Настройки',
    },
    hero: { title:'Добро пожаловать в Bilimjolu!', sub:'Учись. Развивайся. Достигай большего!', cta:'Начать учиться' },
    stats: { attendance:'Успеваемость', students:'Учеников', achievements:'Достижений', events:'Мероприятий' },
    subjects:'Выберите предмет', subjectsAll:'Все предметы',
    questions:'вопросов',
    quick:{ title:'Быстрые действия', schedule:'Расписание', grades:'Оценки', library:'Библиотека', map:'Карта' },
    school:'Наша школа', address:'Аузова 23, Бишкек',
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
  },
  kg: {
    appSub: 'Жеке мектеп',
    student: 'Окуучу',
    nav: {
      home:'Башкы', subjects:'Сабактар', progress:'Жетишүүлөр', schedule:'График',
      library:'Китепкана', achievements:'Жетишкендиктер',
      map:'Мектеп картасы', profile:'Профиль', settings:'Жөндөөлөр',
    },
    hero: { title:'Bilimjoluга кош келдиңиз!', sub:'Оку. Өс. Жетише бер!', cta:'Окууну баштоо' },
    stats: { attendance:'Жетишүү', students:'Окуучулар', achievements:'Жетишкендиктер', events:'Иш-чаралар' },
    subjects:'Предмет тандаңыз', subjectsAll:'Бардык предметтер',
    questions:'суроо',
    quick:{ title:'Тез аракеттер', schedule:'График', grades:'Баалар', library:'Китепкана', map:'Карта' },
    school:'Биздин мектеп', address:'Аузов к., 23, Бишкек',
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
  },
  en: {
    appSub: 'Private School',
    student: 'Student',
    nav: {
      home:'Home', subjects:'Subjects', progress:'Progress', schedule:'Schedule',
      library:'Library', achievements:'Achievements',
      map:'School Map', profile:'Profile', settings:'Settings',
    },
    hero: { title:'Welcome to Bilimjolu!', sub:'Learn. Grow. Achieve more!', cta:'Start Learning' },
    stats: { attendance:'Attendance', students:'Students', achievements:'Achievements', events:'Events' },
    subjects:'Choose a Subject', subjectsAll:'All Subjects',
    questions:'questions',
    quick:{ title:'Quick Actions', schedule:'Schedule', grades:'Grades', library:'Library', map:'Map' },
    school:'Our School', address:'Arasova St, 83',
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
const BADGES = [
  { icon:Star,         name:{ ru:'Отличник',      kg:'Эң жакшы',  en:'Top Student'  }, earned:true  },
  { icon:CheckCircle2, name:{ ru:'100% заданий',  kg:'100% тапш.', en:'100% Tasks'  }, earned:true  },
  { icon:Zap,          name:{ ru:'30 дней подряд',kg:'30 күн',    en:'30-day Streak'}, earned:true  },
  { icon:Trophy,       name:{ ru:'Олимпиец',      kg:'Олимпиада', en:'Olympiad'     }, earned:false },
  { icon:Shield,       name:{ ru:'Командный',     kg:'Команда',   en:'Team Player'  }, earned:false },
  { icon:GraduationCap,name:{ ru:'Пионер',        kg:'Жаңычыл',  en:'Pioneer'      }, earned:false },
]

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
   AI FLOATING BUTTON
══════════════════════════════════════════════════════ */
function FloatingAI({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center transition-all hover:scale-110"
      style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)', boxShadow:'0 8px 32px rgba(124,58,237,0.6)' }}
      aria-label="AI Assistant"
    >
      <Star className="w-6 h-6 text-white fill-white"/>
      <span className="absolute inset-0 rounded-2xl animate-ping opacity-20"
        style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)' }}/>
    </button>
  )
}

/* ══════════════════════════════════════════════════════
   AI MODAL
══════════════════════════════════════════════════════ */
function AIChatModal({ lang, onClose, th }: { lang: Locale; onClose: () => void; th: typeof THEME['dark'] }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative z-10 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: th.sidebar, border: `1px solid ${th.cardBorder}` }}>
        <div className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: `1px solid ${th.divider}` }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: th.accentGrad }}>
              <Star className="w-4 h-4 text-white fill-white"/>
            </div>
            <div>
              <div className="text-sm font-black" style={{ color: th.text }}>AI Помощник</div>
              <div className="text-[9px]" style={{ color: th.muted }}>Bilimjolu · Gemini</div>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10">
            <X className="w-4 h-4" style={{ color: th.muted }}/>
          </button>
        </div>
        <div style={{ height: 420 }}>
          <AIChat locale={lang}/>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   FULL-SCREEN PROFILE VIEW
══════════════════════════════════════════════════════ */
function ProfileView({
  lang, th, xp,
}: { lang: Locale; th: typeof THEME['dark']; xp: number }) {
  const tp = T[lang].profile
  const tb = T[lang].badges

  const [name,       setName]       = useState(() => typeof window !== 'undefined' ? (localStorage.getItem('bilim_name') || 'Аружан Касымова') : 'Аружан Касымова')
  const [editName,   setEditName]   = useState(false)
  const [nameInput,  setNameInput]  = useState(name)
  const [savedMsg,   setSavedMsg]   = useState(false)
  const [avatar,     setAvatar]     = useState<string | null>(() => typeof window !== 'undefined' ? localStorage.getItem('bilim_avatar') : null)
  const fileRef = useRef<HTMLInputElement>(null)

  /* Initials from name */
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()

  function saveName() {
    const trimmed = nameInput.trim()
    if (!trimmed) return
    setName(trimmed)
    localStorage.setItem('bilim_name', trimmed)
    setEditName(false)
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2000)
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const result = ev.target?.result as string
      setAvatar(result)
      localStorage.setItem('bilim_avatar', result)
    }
    reader.readAsDataURL(file)
  }

  function removePhoto() {
    setAvatar(null)
    localStorage.removeItem('bilim_avatar')
    if (fileRef.current) fileRef.current.value = ''
  }

  const quizCount  = Math.floor(xp / 100)
  const streak     = 7
  const rank       = 3

  return (
    <div className="min-h-full pb-10">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl mb-6"
        style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81,#4f46e5)', minHeight: 180 }}>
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
              style={{ background: avatar ? 'transparent' : 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
              {avatar
                ? <img src={avatar} alt="avatar" className="w-full h-full object-cover"/>
                : <span className="text-3xl font-black text-white select-none">{initials}</span>
              }
            </div>
            {/* Camera overlay */}
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl flex items-center justify-center shadow-lg transition-all hover:scale-110"
              style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)' }}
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
            <div className="text-white/55 text-sm mt-1">9А класс · BJ-0001</div>
          </div>

          {/* Saved toast */}
          {savedMsg && (
            <div className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-green-500/20 text-green-300 border border-green-500/30">
              <Check className="w-3 h-3"/> {tp.saved}
            </div>
          )}
        </div>
      </div>

      {/* Photo action buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => fileRef.current?.click()}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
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

      {/* Stats grid */}
      <h3 className="text-sm font-black mb-3" style={{ color: th.text }}>{tp.stats}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon:Star,          val: `${xp}`,     label: tp.totalXP,    color:'#f59e0b' },
          { icon:CheckCircle2,  val: `${quizCount}`, label: tp.quizzes, color:'#10b981' },
          { icon:Zap,           val: `${streak}`,  label: tp.streak,    color:'#f97316' },
          { icon:Trophy,        val: `#${rank}`,   label: tp.rank,      color:'#a78bfa' },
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
          { icon:User,         label: tp.name,  val: name        },
          { icon:GraduationCap,label: tp.class, val: '9А'        },
          { icon:Shield,       label: tp.code,  val: 'BJ-0001'   },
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
      <h3 className="text-sm font-black mb-3" style={{ color: th.text }}>{tb.title}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {BADGES.map(({ icon:Icon, name:bname, earned }, i) => (
          <div key={i}
            className="flex items-center gap-3 p-4 rounded-2xl transition-all"
            style={{
              background: th.card,
              border: `1px solid ${earned ? `${th.accent}30` : th.cardBorder}`,
              opacity: earned ? 1 : 0.5,
            }}>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: earned ? 'linear-gradient(135deg,#f59e0b,#f97316)' : th.navActiveBg }}>
              <Icon className="w-5 h-5" style={{ color: earned ? 'white' : th.muted }}/>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black truncate" style={{ color: th.text }}>{bname[lang]}</div>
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
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   HOME VIEW
══════════════════════════════════════════════════════ */
function HomeView({ lang, th, xp }: { lang: Locale; th: typeof THEME['dark']; xp: number }) {
  const t = T[lang]

  return (
    <div className="space-y-5">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl px-7 py-8 flex items-center justify-between gap-6"
        style={{ background:'linear-gradient(135deg,#1e1b4b,#312e81,#4f46e5)' }}>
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
            style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
            <GraduationCap className="w-8 h-8 text-white"/>
          </div>
          <div className="text-xs font-bold text-white/60">{xp} {t.xp}</div>
        </div>
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'28px 28px' }}/>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {([
          { icon:GraduationCap, val:'98%',   label:t.stats.attendance,  color:'#4f46e5' },
          { icon:User,          val:'1 250', label:t.stats.students,    color:'#06b6d4' },
          { icon:Trophy,        val:'120+',  label:t.stats.achievements,color:'#f59e0b' },
          { icon:Calendar,      val:'12',    label:t.stats.events,      color:'#10b981' },
        ] as const).map(({ icon:Icon, val, label, color }) => (
          <div key={label} className="flex items-center gap-3 p-4 rounded-2xl"
            style={{ background:th.card, border:`1px solid ${th.cardBorder}` }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background:`${color}18` }}>
              <Icon className="w-5 h-5" style={{ color }}/>
            </div>
            <div>
              <div className="text-lg font-black" style={{ color:th.text }}>{val}</div>
              <div className="text-xs" style={{ color:th.muted }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Subjects */}
      <div>
        <div className="flex items-center mb-4">
          <div className="w-1 h-6 rounded-full mr-2" style={{ background:'linear-gradient(to bottom,#4f46e5,#7c3aed)'}}/>
          <h2 className="text-base font-black" style={{ color:th.text }}>{t.subjects}</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SUBJECTS.map(({ code, icon:Icon, names, subs, grad, glow }) => (
            <Link key={code} href={`/${lang}/subjects/${code}`}
              className="group relative overflow-hidden rounded-xl cursor-pointer"
              style={{ background:grad, boxShadow:`0 6px 20px ${glow}`,
                transition:'transform 0.25s cubic-bezier(0.16,1,0.3,1), box-shadow 0.25s ease' }}
              onMouseEnter={e=>(e.currentTarget as HTMLElement).style.transform='translateY(-5px) scale(1.02)'}
              onMouseLeave={e=>(e.currentTarget as HTMLElement).style.transform='translateY(0) scale(1)'}
            >
              {/* Level badge */}
              <div className="absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full z-10"
                style={{ background:'rgba(255,255,255,0.15)', color:'white' }}>
                {lang === 'kg' ? 'Дең. 1–4' : lang === 'en' ? 'Lv. 1–4' : 'Ур. 1–4'}
              </div>
              {/* Icon */}
              <div className="w-14 h-14 mx-auto mt-7 mb-1 flex items-center justify-center drop-shadow-xl
                transition-transform duration-300 group-hover:scale-110">
                <Icon className="w-12 h-12 text-white drop-shadow-lg" strokeWidth={1.5}/>
              </div>
              {/* Text */}
              <div className="px-3 pb-3 relative z-10">
                <div className="text-white font-black text-xs leading-tight">{names[lang]}</div>
                <div className="text-white/55 text-[9px] mt-0.5 leading-snug line-clamp-2">{subs[lang]}</div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-white/45 text-[9px]">10 {t.questions}</span>
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/35 transition-colors">
                    <ChevronRight className="w-3 h-3 text-white"/>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl"
                style={{ background:'linear-gradient(135deg,rgba(255,255,255,0.09),transparent 60%)' }}/>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   SUBJECTS GRID
══════════════════════════════════════════════════════ */
function SubjectsGrid({ lang, th }: { lang: Locale; th: typeof THEME['dark'] }) {
  const t = T[lang]
  
  const subjects = [
    { id: 'math', name: { ru: 'Математика', kg: 'Математика', en: 'Mathematics' }, icon: Calculator, color: '#3b82f6' },
    { id: 'physics', name: { ru: 'Физика', kg: 'Физика', en: 'Physics' }, icon: Atom, color: '#8b5cf6' },
    { id: 'chemistry', name: { ru: 'Химия', kg: 'Химия', en: 'Chemistry' }, icon: FlaskConical, color: '#10b981' },
    { id: 'biology', name: { ru: 'Биология', kg: 'Биология', en: 'Biology' }, icon: Dna, color: '#84cc16' },
    { id: 'cs', name: { ru: 'Информатика', kg: 'Информатика', en: 'Computer Science' }, icon: Monitor, color: '#64748b' },
    { id: 'history', name: { ru: 'История', kg: 'Тарых', en: 'History' }, icon: Landmark, color: '#f59e0b' },
    { id: 'language', name: { ru: 'Английский', kg: 'Англис тили', en: 'English' }, icon: Languages, color: '#06b6d4' },
    { id: 'literature', name: { ru: 'Литература', kg: 'Адабият', en: 'Literature' }, icon: BookOpen, color: '#ef4444' },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {subjects.map((subject) => {
        const Icon = subject.icon
        return (
          <div
            key={subject.id}
            className="group cursor-pointer rounded-2xl p-6 transition-all duration-300 hover:scale-105"
            style={{
              background: th.card,
              border: `1px solid ${th.cardBorder}`,
            }}
          >
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
              style={{ backgroundColor: `${subject.color}15` }}
            >
              <Icon className="w-7 h-7" style={{ color: subject.color }} />
            </div>
            <h3 className="font-bold text-lg mb-2" style={{ color: th.text }}>
              {subject.name[lang]}
            </h3>
            <p className="text-sm" style={{ color: th.muted }}>
              {t.questions}: 10
            </p>
            <div className="mt-4 flex items-center text-sm font-medium" style={{ color: subject.color }}>
              <span>{lang === 'ru' ? 'Начать' : lang === 'kg' ? 'Баштоо' : 'Start'}</span>
              <ArrowRight className="w-4 h-4 ml-1 transition-transform duration-300 group-hover:translate-x-1" />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   SUBJECTS VIEW
══════════════════════════════════════════════════════ */
function SubjectsView({ lang, th }: { lang: Locale; th: typeof THEME['dark'] }) {
  const t = T[lang]
  return (
    <div>
      <h1 className="text-2xl font-black mb-6" style={{ color: th.text }}>
        {t.nav.subjects}
      </h1>
      <SubjectsGrid lang={lang} th={th}/>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   COMING SOON VIEW
══════════════════════════════════════════════════════ */
function SoonView({ lang, th }: { lang: Locale; th: typeof THEME['dark'] }) {
  const t = T[lang]
  return (
    <div className="flex flex-col items-center justify-center py-28 gap-4">
      <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
        style={{ background: th.navActiveBg }}>
        <Settings className="w-9 h-9" style={{ color: th.accent }}/>
      </div>
      <div className="text-xl font-black" style={{ color: th.text }}>{t.soon}</div>
      <div className="text-sm" style={{ color: th.muted }}>{t.soonDesc}</div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════ */
export default function MainPage() {
  const params  = useParams()
  const lang    = ((params?.lang as string) ?? 'ru') as Locale
  const t       = T[lang] ?? T.ru

  const [active,   setActive]   = useState<NavId>('home')
  const [sideOpen, setSideOpen] = useState(false)
  const [xp,       setXp]       = useState(0)
  const [aiOpen,   setAiOpen]   = useState(false)
  const [theme,    setTheme]    = useState<Theme>('dark')

  const th = THEME[theme]

  useEffect(() => {
    const savedXp    = parseInt(localStorage.getItem('bilim_total_score') ?? '0', 10)
    const savedTheme = (localStorage.getItem('bilim_theme') ?? 'dark') as Theme
    setXp(savedXp)
    setTheme(savedTheme)
  }, [])

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('bilim_theme', next)
  }

  const NAV: { id: NavId; icon: React.ElementType; label: string }[] = [
    { id:'home',         icon:Home,        label:t.nav.home         },
    { id:'subjects',     icon:BookOpen,    label:t.nav.subjects     },
    { id:'progress',     icon:BarChart3,   label:t.nav.progress     },
    { id:'schedule',     icon:Calendar,    label:t.nav.schedule     },
    { id:'library',      icon:BookMarked,  label:t.nav.library      },
    { id:'achievements', icon:Trophy,      label:t.nav.achievements },
    { id:'map',          icon:MapPin,      label:t.nav.map          },
    { id:'profile',      icon:User,        label:t.nav.profile      },
    { id:'settings',     icon:Settings,    label:t.nav.settings     },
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
        {NAV.map(({ id, icon:Icon, label }) => (
          <button key={id}
            onClick={() => { setActive(id); setSideOpen(false) }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 text-left"
            style={active === id
              ? { background: th.navActiveBg, color: th.navActive, border:`1px solid ${th.cardBorder}` }
              : { color: th.navIdle, background:'transparent', border:'1px solid transparent' }}>
            <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2}/>
            {label}
          </button>
        ))}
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
        <Link href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors"
          style={{ color: th.navIdle }}>
          <LogOut className="w-4 h-4 flex-shrink-0" strokeWidth={2}/>
          {t.logout}
        </Link>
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
          <SidebarContent/>
        </div>

        {/* Sidebar — mobile drawer */}
        <div className={`fixed inset-y-0 left-0 z-50 w-64 lg:hidden transition-transform duration-300 ${sideOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <SidebarContent/>
        </div>

        {/* Main column */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* Header */}
          <header className="sticky top-0 z-30 flex items-center gap-3 px-5 py-3"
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
              {/* XP */}
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black"
                style={{ background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'#1c1917' }}>
                <Star className="w-3.5 h-3.5"/> {xp} {t.xp}
              </div>

              {/* Bell */}
              <button className="relative p-2 rounded-xl transition-colors hover:bg-black/5"
                style={{ color: th.muted }}>
                <Bell className="w-5 h-5"/>
                <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full text-[8px] font-black text-white flex items-center justify-center"
                  style={{ background:'#ef4444' }}>3</span>
              </button>

              {/* Avatar button */}
              <button onClick={() => setActive('profile')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-colors hover:bg-black/5">
                <AvatarThumb th={th}/>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-black" style={{ color: th.text }}>
                    {typeof window !== 'undefined' ? (localStorage.getItem('bilim_name') || 'Аружан') : 'Аружан'}
                  </div>
                  <div className="text-[9px]" style={{ color: th.muted }}>{t.student}</div>
                </div>
              </button>
            </div>
          </header>

          {/* Content */}
          <div className="flex flex-1 gap-5 p-5 overflow-hidden">
            <main className="flex-1 overflow-y-auto min-w-0">
              {active === 'home'     && <HomeView    lang={lang} th={th} xp={xp}/>}
              {active === 'subjects' && <SubjectsView lang={lang} th={th}/>}
              {active === 'profile'  && <ProfileView lang={lang} th={th} xp={xp}/>}
              {active === 'map'      && (
                <div>
                  <SchoolMapSection locale={lang}/>
                </div>
              )}
              {!['home','subjects','profile','map'].includes(active) && <SoonView lang={lang} th={th}/>}
            </main>

            {/* Right panel — xl only */}
            <aside className="hidden xl:flex flex-col gap-4 w-[260px] min-w-[260px]">
            </aside>
          </div>
        </div>
      </div>

      {/* Floating AI */}
      {!aiOpen && <FloatingAI onOpen={() => setAiOpen(true)}/>}
      {aiOpen  && <AIChatModal lang={lang} onClose={() => setAiOpen(false)} th={th}/>}
    </>
  )
}

/* ── Small avatar thumbnail (reads from localStorage) ── */
function AvatarThumb({ th }: { th: typeof THEME['dark'] }) {
  const [avatar, setAvatar] = useState<string | null>(null)
  const [name,   setName]   = useState('АК')

  useEffect(() => {
    setAvatar(localStorage.getItem('bilim_avatar'))
    const n = localStorage.getItem('bilim_name') || 'Аружан Касымова'
    setName(n.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase())
  }, [])

  return (
    <div className="w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center text-xs font-black text-white flex-shrink-0"
      style={{ background: avatar ? 'transparent' : th.accentGrad }}>
      {avatar
        ? <img src={avatar} alt="avatar" className="w-full h-full object-cover"/>
        : <span>{name}</span>
      }
    </div>
  )
}
