'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  Home, BookOpen, TrendingUp, Calendar, Library, Bell,
  Trophy, MapPin, User, ChevronRight, Search,
  Star, Zap, Menu, X, MessageSquare, Send,
  Loader2, CheckCircle, BarChart3, Users, Award, Sparkles,
} from 'lucide-react'
import { LogoutButton } from '@/components/LogoutButton'
import { BadgeIcon } from '@/components/BadgeIcon'
import { useStudentBadges } from '@/hooks/useStudentBadges'
import { pickText } from '@/lib/content'

/* ── Types & Config ──────────────────────────────────────────────────────── */
type Locale = 'ru' | 'kg' | 'en'
type NavId  = 'home' | 'path' | 'progress' | 'schedule' | 'library' |
              'news' | 'achievements' | 'map' | 'profile' | 'settings'

interface DashboardProps { lang: Locale }

/* ── i18n copy ───────────────────────────────────────────────────────────── */
const T = {
  ru: {
    appName: 'Bilimjolu', appSub: 'Smart School',
    search: 'Поиск по платформе...', notif: 'Уведомления',
    student: 'Ученик',
    nav: {
      home: 'Главная', path: 'Мой путь', progress: 'Успеваемость',
      schedule: 'Расписание', library: 'Библиотека', news: 'Новости',
      achievements: 'Информация', map: 'Карта школы',
      profile: 'Профиль', settings: 'Настройки',
    },
    hero: { title: 'Добро пожаловать в Bilimjolu!', sub: 'Учись. Развивайся. Достигай большего!', cta: 'Мой путь' },
    stats: { attendance: 'Успеваемость', students: 'Учеников', achievements: 'Достижений', events: 'Мероприятий' },
    subjects: 'Выберите предмет', subjectsAll: 'Все предметы',
    ai: { title: 'AI Помощник', beta: 'Beta', placeholder: 'Задай вопрос школе...', hint: 'Например: «Какие оценки у меня по математике?»', send: 'Отправить' },
    quick: { title: 'Быстрые действия', schedule: 'Проверить расписание', grades: 'Посмотреть оценки', library: 'Открыть библиотеку', map: 'Как добраться до школы' },
    school: 'Наша школа', address: 'ул. Ауэзова, 23, Бишкек',
    motivate: 'Стремись к большему!',
    xp: 'XP',
    logout: 'Выйти',
  },
  kg: {
    appName: 'Bilimjolu', appSub: 'Smart School',
    search: 'Платформада издөө...', notif: 'Билдирүүлөр',
    student: 'Окуучу',
    nav: {
      home: 'Башкы', path: 'Менин жолум', progress: 'Жетишүүлөр',
      schedule: 'Сабак графиги', library: 'Китепкана', news: 'Жаңылыктар',
      achievements: 'Маалымат', map: 'Мектеп картасы',
      profile: 'Профиль', settings: 'Жөндөөлөр',
    },
    hero: { title: 'Bilimjoluга кош келдиңиз!', sub: 'Оку. Өс. Жетише бер!', cta: 'Менин жолум' },
    stats: { attendance: 'Жетишүү', students: 'Окуучулар', achievements: 'Жетишкендиктер', events: 'Иш-чаралар' },
    subjects: 'Предмет тандаңыз', subjectsAll: 'Бардык предметтер',
    ai: { title: 'AI Жардамчы', beta: 'Beta', placeholder: 'Суроо бер...', hint: 'Мисалы: «Менин математикадан баам кандай?»', send: 'Жиберүү' },
    quick: { title: 'Тез аракеттер', schedule: 'Графикти текшерүү', grades: 'Баяларды көрүү', library: 'Китепкананы ачуу', map: 'Мектепке кантип жетүү' },
    school: 'Биздин мектеп', address: 'Ауэзов көч., 23, Бишкек',
    motivate: 'Чоңурак максат коюңуз!',
    xp: 'XP',
    logout: 'Чыгуу',
  },
  en: {
    appName: 'Bilimjolu', appSub: 'Smart School',
    search: 'Search the platform...', notif: 'Notifications',
    student: 'Student',
    nav: {
      home: 'Home', path: 'My Path', progress: 'Progress',
      schedule: 'Schedule', library: 'Library', news: 'News',
      achievements: 'Achievements', map: 'School Map',
      profile: 'Profile', settings: 'Settings',
    },
    hero: { title: 'Welcome to Bilimjolu!', sub: 'Learn. Grow. Achieve more!', cta: 'My Path' },
    stats: { attendance: 'Attendance', students: 'Students', achievements: 'Achievements', events: 'Events' },
    subjects: 'Choose a Subject', subjectsAll: 'All Subjects',
    ai: { title: 'AI Assistant', beta: 'Beta', placeholder: 'Ask a question...', hint: 'E.g.: "What are my math grades?"', send: 'Send' },
    quick: { title: 'Quick Actions', schedule: 'Check schedule', grades: 'View grades', library: 'Open library', map: 'How to get to school' },
    school: 'Our School', address: '23 Auezov St, Bishkek',
    motivate: 'Aim higher!',
    xp: 'XP',
    logout: 'Log out',
  },
}

/* ── Subject data ────────────────────────────────────────────────────────── */
const SUBJECT_DATA = [
  {
    code: 'physics', emoji: '⚛️',
    names:  { ru: 'Физика',           kg: 'Физика',       en: 'Physics'     },
    subs:   { ru: 'Открой законы Вселенной', kg: 'Ааламдын мыйзамдарын ач', en: 'Discover the laws of the Universe' },
    grad: 'linear-gradient(145deg,#1a1a6e 0%,#4a1a8e 50%,#8b2fc9 100%)',
    glow: 'rgba(139,47,201,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <circle cx="40" cy="40" r="10" fill="#f97316" opacity="0.95"/>
        <ellipse cx="40" cy="40" rx="34" ry="12" stroke="#818cf8" strokeWidth="2.5" opacity="0.8"/>
        <ellipse cx="40" cy="40" rx="34" ry="12" stroke="#c084fc" strokeWidth="2" opacity="0.7" transform="rotate(60 40 40)"/>
        <ellipse cx="40" cy="40" rx="34" ry="12" stroke="#818cf8" strokeWidth="2" opacity="0.6" transform="rotate(120 40 40)"/>
        <circle cx="40" cy="40" r="22" fill="#8b2fc9" opacity="0.12"/>
      </svg>
    ),
  },
  {
    code: 'chemistry', emoji: '⚗️',
    names:  { ru: 'Химия',            kg: 'Химия',        en: 'Chemistry'   },
    subs:   { ru: 'Изучай вещества и их превращения', kg: 'Заттарды үйрөн', en: 'Study matter and reactions' },
    grad: 'linear-gradient(145deg,#0d1b4b 0%,#1a4a7a 40%,#1a7a4a 100%)',
    glow: 'rgba(26,122,74,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <path d="M28,22 L28,45 L14,65 L66,65 L52,45 L52,22Z" fill="#7b2ff7" fillOpacity="0.8" stroke="#06b6d4" strokeWidth="1.5"/>
        <line x1="28" y1="22" x2="52" y2="22" stroke="#e0f2fe" strokeWidth="2.5"/>
        <path d="M18,58 C34,52 50,55 62,58 L66,65 L14,65Z" fill="#06b6d4" opacity="0.6"/>
        <circle cx="30" cy="52" r="3" fill="white" opacity="0.6"/>
        <circle cx="44" cy="47" r="2" fill="white" opacity="0.5"/>
        <circle cx="52" cy="54" r="3.5" fill="white" opacity="0.55"/>
      </svg>
    ),
  },
  {
    code: 'mathematics', emoji: '🔢',
    names:  { ru: 'Математика',       kg: 'Математика',   en: 'Mathematics' },
    subs:   { ru: 'Решай. Думай. Развивайся.', kg: 'Чеч. Ойло. Өс.', en: 'Solve. Think. Grow.' },
    grad: 'linear-gradient(145deg,#1a0a5e 0%,#3a1a9e 50%,#6a3de8 100%)',
    glow: 'rgba(106,61,232,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <rect x="14" y="12" width="52" height="58" rx="6" fill="#6a3de8" opacity="0.85"/>
        <rect x="20" y="20" width="40" height="18" rx="3" fill="#1e1b4b" opacity="0.9"/>
        <text x="27" y="34" fontSize="11" fontWeight="800" fill="#fbbf24" fontFamily="monospace">100</text>
        {[[20,46],[34,46],[48,46],[62,46],[20,58],[34,58],[48,58],[62,58]].map(([x,y],i)=>(
          <rect key={i} x={x-5} y={y-5} width="10" height="8" rx="2"
            fill={i===3?'#f97316':i===7?'#6a3de8':'#312e81'} opacity="0.9"/>
        ))}
        <text x="52" y="22" fontSize="12" fontFamily="serif" fill="#fbbf24" opacity="0.8">π</text>
      </svg>
    ),
  },
  {
    code: 'biology', emoji: '🧬',
    names:  { ru: 'Биология',         kg: 'Биология',     en: 'Biology'     },
    subs:   { ru: 'Познай жизнь во всех её формах', kg: 'Жашоону тааны', en: 'Discover life in all forms' },
    grad: 'linear-gradient(145deg,#022c22 0%,#064e3b 50%,#047857 100%)',
    glow: 'rgba(16,185,129,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        {[0,1,2,3,4].map(i=>(
          <g key={i}>
            <circle cx={28+Math.sin(i*1.2)*14} cy={8+i*16} r="5" fill="#06b6d4" opacity="0.85"/>
            <circle cx={52-Math.sin(i*1.2)*14} cy={8+i*16} r="5" fill="#34d399" opacity="0.8"/>
            <line x1={28+Math.sin(i*1.2)*14} y1={8+i*16}
                  x2={52-Math.sin(i*1.2)*14} y2={8+i*16}
              stroke="#a7f3d0" strokeWidth="2" opacity="0.6"/>
          </g>
        ))}
        <circle cx="58" cy="18" r="8" fill="#10b981" opacity="0.65"/>
      </svg>
    ),
  },
  {
    code: 'informatics', emoji: '💻',
    names:  { ru: 'Информатика',      kg: 'Информатика',  en: 'Informatics' },
    subs:   { ru: 'Создавай цифровой мир', kg: 'Санариптик дүйнө жаратуу', en: 'Build the digital world' },
    grad: 'linear-gradient(145deg,#0c1a3a 0%,#1e3a8a 50%,#2563eb 100%)',
    glow: 'rgba(59,130,246,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <rect x="8" y="18" width="64" height="42" rx="4" fill="#0f172a" stroke="#3b82f6" strokeWidth="2"/>
        <rect x="12" y="22" width="56" height="34" rx="2" fill="#020617" opacity="0.95"/>
        <line x1="8" y1="62" x2="72" y2="62" stroke="#3b82f6" strokeWidth="2.5"/>
        <text x="16" y="37" fontSize="7" fontFamily="monospace" fill="#818cf8">{'<div className='}</text>
        <text x="16" y="47" fontSize="7" fontFamily="monospace" fill="#34d399">{'  "world">'}</text>
        <text x="16" y="57" fontSize="7" fontFamily="monospace" fill="#f97316">{'Hello 🌍'}</text>
        <text x="54" y="18" fontSize="12" fontWeight="800" fill="#818cf8" fontFamily="monospace">{'</>'}</text>
      </svg>
    ),
  },
  {
    code: 'history', emoji: '🏛️',
    names:  { ru: 'История',          kg: 'Тарых',        en: 'History'     },
    subs:   { ru: 'Путешествуй во времени', kg: 'Убакытта саякат жасоо', en: 'Travel through time' },
    grad: 'linear-gradient(145deg,#3d1a00 0%,#78350f 50%,#d97706 100%)',
    glow: 'rgba(217,119,6,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        {[18,32,46].map((x,i)=>(
          <g key={i}>
            <rect x={x-6} y="20" width="12" height="5" fill="#d97706" opacity="0.9"/>
            <rect x={x-4} y="25" width="8" height="40" fill="#d97706" opacity="0.65"/>
            <rect x={x-6} y="65" width="12" height="4" fill="#d97706" opacity="0.9"/>
          </g>
        ))}
        <rect x="8" y="15" width="50" height="7" fill="#d97706" opacity="0.8"/>
        <polygon points="8,15 33,4 58,15" fill="#f59e0b" opacity="0.5"/>
        <g transform="translate(55,30)">
          <rect x="0" y="0" width="20" height="34" rx="1" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" opacity="0.85"/>
          <line x1="4" y1="8"  x2="16" y2="8"  stroke="#d97706" strokeWidth="1" opacity="0.5"/>
          <line x1="4" y1="14" x2="16" y2="14" stroke="#d97706" strokeWidth="1" opacity="0.5"/>
          <line x1="4" y1="20" x2="14" y2="20" stroke="#d97706" strokeWidth="1" opacity="0.5"/>
        </g>
      </svg>
    ),
  },
  {
    code: 'algebra', emoji: '➗',
    names:  { ru: 'Алгебра',          kg: 'Алгебра',      en: 'Algebra'     },
    subs:   { ru: 'Уравнения, функции, числа', kg: 'Теңдемелер, функциялар', en: 'Equations and functions' },
    grad: 'linear-gradient(145deg,#1e0a4a 0%,#4c1d95 55%,#7c3aed 100%)',
    glow: 'rgba(71,85,105,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <polygon points="40,8 72,26 72,62 40,80 8,62 8,26" fill="#7c3aed" fillOpacity="0.3" stroke="#a78bfa" strokeWidth="2"/>
        <polygon points="40,20 60,30 60,52 40,62 20,52 20,30" fill="#7c3aed" fillOpacity="0.3" stroke="#a78bfa" strokeWidth="1.5"/>
        <text x="6"  y="20"  fontSize="11" fontFamily="monospace" fontWeight="700" fill="#f97316" opacity="0.9">x²</text>
        <text x="52" y="72" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#fbbf24" opacity="0.85">f(x)</text>
        <text x="8"  y="72" fontSize="9"  fontFamily="monospace" fill="#a78bfa" opacity="0.75">∑∞</text>
      </svg>
    ),
  },
  {
    code: 'english', emoji: '🇬🇧',
    names:  { ru: 'Английский язык',  kg: 'Англис тили',  en: 'English'     },
    subs:   { ru: 'Говори. Понимай. Путешествуй.', kg: 'Сүйлөй. Түшүн. Саякат жаса.', en: 'Speak. Understand. Travel.' },
    grad: 'linear-gradient(145deg,#0c2a4a 0%,#1d4ed8 50%,#3b82f6 100%)',
    glow: 'rgba(96,165,250,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <rect x="6" y="14" width="68" height="44" rx="5" fill="#1d4ed8" opacity="0.9"/>
        <line x1="6"  y1="36" x2="74" y2="36" stroke="white" strokeWidth="8" opacity="0.95"/>
        <line x1="40" y1="14" x2="40" y2="58" stroke="white" strokeWidth="8" opacity="0.95"/>
        <line x1="6"  y1="14" x2="74" y2="58" stroke="white" strokeWidth="3" opacity="0.65"/>
        <line x1="74" y1="14" x2="6"  y2="58" stroke="white" strokeWidth="3" opacity="0.65"/>
        <line x1="6"  y1="36" x2="74" y2="36" stroke="#ef4444" strokeWidth="4" opacity="0.95"/>
        <line x1="40" y1="14" x2="40" y2="58" stroke="#ef4444" strokeWidth="4" opacity="0.95"/>
        <line x1="6"  y1="58" x2="74" y2="58" stroke="white" strokeWidth="2.5"/>
        <circle cx="62" cy="66" r="12" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="2.5" opacity="0.9"/>
        <line x1="62" y1="66" x2="62" y2="58" stroke="#fbbf24" strokeWidth="1.5"/>
        <line x1="62" y1="66" x2="68" y2="66" stroke="#fbbf24" strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    code: 'kyrgyz', emoji: '📖',
    names:  { ru: 'Кыргыз тили',      kg: 'Кыргыз тили',  en: 'Kyrgyz Lang' },
    subs:   { ru: 'Язык, культура, наследие', kg: 'Тил, маданият, мурас', en: 'Language, culture, heritage' },
    grad: 'linear-gradient(145deg,#4a0a0a 0%,#991b1b 50%,#dc2626 100%)',
    glow: 'rgba(239,68,68,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <rect x="10" y="8" width="60" height="66" rx="4" fill="#dc2626" opacity="0.85"/>
        <rect x="18" y="16" width="44" height="50" rx="2" fill="#7f1d1d" opacity="0.65"/>
        <path d="M20,22 C32,16 40,20 40,24 L40,66 C40,64 32,60 20,66Z"
          fill="#fef9f0" opacity="0.9"/>
        <path d="M60,22 C48,16 40,20 40,24 L40,66 C40,64 48,60 60,66Z"
          fill="#fef9f0" opacity="0.85"/>
        <circle cx="66" cy="20" r="10" stroke="#fcd34d" strokeWidth="2.5" fill="none" opacity="0.9"/>
        {[0,45,90,135,180,225,270,315].map((deg,i)=>(
          <line key={i}
            x1={66+Math.cos(deg*Math.PI/180)*4} y1={20+Math.sin(deg*Math.PI/180)*4}
            x2={66+Math.cos(deg*Math.PI/180)*8} y2={20+Math.sin(deg*Math.PI/180)*8}
            stroke="#fcd34d" strokeWidth="1.3" opacity="0.8"/>
        ))}
      </svg>
    ),
  },
  {
    code: 'geometry', emoji: '📐',
    names:  { ru: 'Геометрия',        kg: 'Геометрия',    en: 'Geometry'    },
    subs:   { ru: 'Фигуры, теоремы, пространство', kg: 'Фигуралар, теоремалар', en: 'Shapes and theorems' },
    grad: 'linear-gradient(145deg,#0a1a3a 0%,#0369a1 55%,#0ea5e9 100%)',
    glow: 'rgba(14,165,233,0.5)',
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        <polygon points="40,6 74,70 6,70" stroke="#0ea5e9" strokeWidth="3"
          fill="#0ea5e9" fillOpacity="0.15"/>
        <line x1="40" y1="6" x2="40" y2="70" stroke="#38bdf8" strokeWidth="1.8"
          strokeDasharray="4 3" opacity="0.65"/>
        <rect x="40" y="60" width="10" height="10" stroke="#0ea5e9" strokeWidth="1.5"
          fill="none" opacity="0.7"/>
        <circle cx="40" cy="48" r="22" stroke="#38bdf8" strokeWidth="2" fill="none" opacity="0.4"/>
        <text x="44" y="76" fontSize="8" fontFamily="monospace" fontWeight="700"
          fill="#38bdf8" opacity="0.8">a²+b²=c²</text>
      </svg>
    ),
  },
]

/* ── Mini AI Chat ─────────────────────────────────────────────────────────── */
function MiniAIChat({ lang }: { lang: Locale }) {
  const t = T[lang].ai
  const [input, setInput]     = useState('')
  const [msgs,  setMsgs]      = useState<{ role: 'user'|'ai'; text: string }[]>([])
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  async function send() {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setMsgs(m => [...m, { role: 'user', text }])
    setLoading(true)
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json() as { reply?: string; error?: string }
      setMsgs(m => [...m, { role: 'ai', text: data.reply ?? data.error ?? '...' }])
    } catch {
      setMsgs(m => [...m, { role: 'ai', text: '⚠️ Ошибка соединения' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="db-card flex flex-col" style={{ minHeight: 220 }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-lg"
          style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>✨</div>
        <div>
          <div className="text-sm font-black db-text">{t.title}</div>
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
            style={{ background: 'rgba(71,85,105,0.15)', color: '#475569' }}>{t.beta}</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 mb-3 max-h-32 pr-1">
        {msgs.length === 0 && (
          <p className="text-xs db-muted italic px-2 py-1 rounded-lg"
            style={{ background: 'rgba(71,85,105,0.06)' }}>{t.hint}</p>
        )}
        {msgs.map((m, i) => (
          <div key={i}
            className={`text-xs px-3 py-2 rounded-xl max-w-[90%] ${
              m.role === 'user' ? 'ml-auto text-white' : 'db-text'
            }`}
            style={m.role === 'user'
              ? { background: 'linear-gradient(135deg,#334155,#475569)' }
              : { background: 'rgba(51,65,85,0.08)', border: '1px solid rgba(51,65,85,0.12)' }}>
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="text-xs px-3 py-2 rounded-xl db-muted flex items-center gap-1.5"
            style={{ background: 'rgba(51,65,85,0.08)' }}>
            <Loader2 className="w-3 h-3 animate-spin"/> ...
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && void send()}
          placeholder={t.placeholder}
          className="flex-1 text-xs px-3 py-2 rounded-xl outline-none db-text"
          style={{ background: 'rgba(51,65,85,0.07)', border: '1px solid rgba(51,65,85,0.15)' }}
        />
        <button onClick={() => void send()} disabled={loading || !input.trim()}
          className="w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:scale-105 disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>
          <Send className="w-3.5 h-3.5 text-white"/>
        </button>
      </div>
    </div>
  )
}

/* ── Main Dashboard Component ─────────────────────────────────────────────── */
export default function StudentDashboard({ lang }: DashboardProps) {
  const { badges } = useStudentBadges()
  const t = T[lang]
  const [active,     setActive]     = useState<NavId>('home')
  const [sideOpen,   setSideOpen]   = useState(false)
  const [xp,         setXp]         = useState(0)
  const [search,     setSearch]     = useState('')
  const [userAvatar, setUserAvatar] = useState<string | null>(null)
  const [userName,   setUserName]   = useState<string>('user')
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  /* Load XP and user profile from localStorage and API */
  useEffect(() => {
    // Fetch dashboard data from API
    async function fetchDashboard() {
      try {
        setLoading(true)
        const res = await fetch('/api/student/dashboard')
        const json = await res.json()
        
        console.log('[StudentDashboard] API Response:', json)
        
        if (json.success && json.data?.student) {
          setDashboardData(json.data)
          
          console.log('[StudentDashboard] Loaded data:', {
            badges: json.data.badges?.length || 0,
            grades: json.data.grades?.recent?.length || 0,
            xp: json.data.student.experiencePoints,
          })
          
          // Обновляем данные из API
          const student = json.data.student
          if (student.name) {
            setUserName(student.name)
          }
          
          // ✅ Используем XP из базы данных, а не localStorage
          if (typeof student.experiencePoints === 'number') {
            setXp(student.experiencePoints)
          }
        }
      } catch (error) {
        console.error('Failed to load dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
    
    // Загружаем аватар из localStorage (пока что)
    const avatar = localStorage.getItem('bilim_avatar')
    if (avatar) setUserAvatar(avatar)
  }, [])

  // Проверяем является ли пользователь реальным учеником (не гостем)
  const isStudent = dashboardData?.student?.id !== null && dashboardData?.student?.id !== undefined
  
  // Для гостей показываем только базовую навигацию (без персональных данных)
  const navItems: { id: NavId; icon: React.ElementType; label: string }[] = isStudent ? [
    { id: 'home',         icon: Home,       label: t.nav.home         },
    { id: 'path',         icon: TrendingUp, label: t.nav.path         },
    { id: 'progress',     icon: BarChart3,  label: t.nav.progress     },
    { id: 'schedule',     icon: Calendar,   label: t.nav.schedule     },
    { id: 'library',      icon: Library,    label: t.nav.library      },
    { id: 'news',         icon: Bell,       label: t.nav.news         },
    { id: 'achievements', icon: Trophy,     label: t.nav.achievements },
    { id: 'map',          icon: MapPin,     label: t.nav.map          },
    { id: 'profile',      icon: User,       label: t.nav.profile      },
  ] : [
    // Гость - только общая информация
    { id: 'home',         icon: Home,       label: t.nav.home         },
    { id: 'library',      icon: Library,    label: t.nav.library      },
    { id: 'news',         icon: Bell,       label: t.nav.news         },
    { id: 'map',          icon: MapPin,     label: t.nav.map          },
  ]

  // Быстрые действия - только для учеников
  const quickActions = isStudent ? [
    { icon: Calendar,  label: t.quick.schedule, href: `/${lang}/schedule` },
    { icon: BarChart3, label: t.quick.grades,   href: `/${lang}/progress` },
    { icon: Library,   label: t.quick.library,  href: `/${lang}/library` },
    { icon: MapPin,    label: t.quick.map,      href: `/${lang}/map` },
  ] : [
    // Гость - только общие ссылки
    { icon: Library,   label: t.quick.library,  href: `/${lang}/library` },
    { icon: MapPin,    label: t.quick.map,      href: `/${lang}/map` },
  ]

  const filteredSubjects = SUBJECT_DATA.filter(s =>
    s.names[lang].toLowerCase().includes(search.toLowerCase()) ||
    s.subs[lang].toLowerCase().includes(search.toLowerCase())
  )

  /* ── Sidebar ────────────────────────────────────────────────────────────── */
  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside className={`db-sidebar flex flex-col ${mobile ? 'w-full' : 'w-[220px] min-w-[220px]'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
          style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>📘</div>
        <div>
          <div className="text-sm font-black text-white">{t.appName}</div>
          <div className="text-[9px] font-semibold tracking-wider uppercase" style={{ color: '#cbd5e1' }}>
            {t.appSub}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ id, icon: Icon, label }) => {
          // For pages that have routes, use Link
          const hasRoute = ['progress', 'schedule', 'library', 'map', 'news'].includes(id)
          
          if (hasRoute) {
            const route = id === 'news' ? '/news' : `/${lang}/${id}`
            return (
              <Link
                key={id}
                href={route}
                onClick={() => setSideOpen(false)}
                className={`db-nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  active === id ? 'db-nav-active' : 'db-nav-idle'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2}/>
                {label}
              </Link>
            )
          }
          
          // For internal views, use button
          return (
            <button key={id} onClick={() => { setActive(id); setSideOpen(false) }}
              className={`db-nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                active === id ? 'db-nav-active' : 'db-nav-idle'
              }`}>
              <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2}/>
              {label}
            </button>
          )
        })}
      </nav>

      {/* Motivate strip */}
      <div className="mx-3 mb-3 rounded-2xl p-4 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>
        <div className="text-2xl mb-1">🏆</div>
        <div className="text-xs font-black text-white leading-snug">{t.motivate}</div>
        <button className="mt-2 w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
          <ChevronRight className="w-3.5 h-3.5 text-white"/>
        </button>
        <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/5"/>
      </div>

      {/* Logout */}
      <div className="px-3 pb-4">
        <LogoutButton label={t.logout}
          className="db-nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold db-nav-idle text-left disabled:opacity-60"/>
      </div>
    </aside>
  )

  /* ── Main area: Home ─────────────────────────────────────────────────────── */
  const HomeView = () => (
    <div className="space-y-5">

      {/* Welcome hero */}
      <div className="db-hero relative overflow-hidden rounded-2xl px-7 py-7 flex items-center justify-between gap-6">
        <div className="relative z-10">
          <h1 className="text-2xl font-black text-white leading-tight">{t.hero.title}</h1>
          <p className="text-white/65 text-sm mt-1">{t.hero.sub}</p>
          <Link href={`/${lang}/subjects`}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.18)', color: 'white', backdropFilter: 'blur(8px)' }}>
            {t.hero.cta} <ChevronRight className="w-4 h-4"/>
          </Link>
        </div>
        {/* Hero illustration */}
        <div className="hidden sm:block relative z-10 flex-shrink-0 w-28 h-28 opacity-90">
          <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
            {/* Graduation cap */}
            <ellipse cx="60" cy="52" rx="38" ry="8" fill="#c7d2fe" opacity="0.9"/>
            <rect x="22" y="22" width="76" height="30" rx="4" fill="#818cf8" opacity="0.85"/>
            <rect x="28" y="28" width="64" height="18" rx="2" fill="#4f46e5" opacity="0.9"/>
            <line x1="60" y1="52" x2="60" y2="68" stroke="#c7d2fe" strokeWidth="3"/>
            <circle cx="60" cy="70" r="4" fill="#fbbf24"/>
            {/* Stars */}
            {[[20,20],[100,25],[15,85],[105,80]].map(([x,y],i)=>(
              <circle key={i} cx={x} cy={y} r="2.5" fill="#fbbf24" opacity="0.7"/>
            ))}
            {/* Books */}
            <rect x="30" y="68" width="20" height="28" rx="2" fill="#f97316" opacity="0.85"/>
            <rect x="52" y="72" width="18" height="24" rx="2" fill="#34d399" opacity="0.85"/>
            <rect x="72" y="68" width="20" height="28" rx="2" fill="#c084fc" opacity="0.85"/>
          </svg>
        </div>
        {/* BG decor */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }}/>
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/5"/>
      </div>

      {/* Stats strip - только для учеников */}
      {isStudent && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: '🎓', val: '98%',  label: t.stats.attendance, color: '#334155' },
            { icon: '👥', val: '1 250',label: t.stats.students,   color: '#06b6d4' },
            { icon: '🏆', val: '120+', label: t.stats.achievements,color: '#f59e0b' },
            { icon: '📅', val: '12',   label: t.stats.events,     color: '#10b981' },
          ].map(({ icon, val, label, color }) => (
            <div key={label} className="db-card flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: `${color}18` }}>{icon}</div>
              <div>
                <div className="text-lg font-black db-text">{val}</div>
                <div className="text-xs db-muted">{label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subjects section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(to bottom,#334155,#475569)' }}/>
            <h2 className="text-base font-black db-text">{t.subjects}</h2>
          </div>
          <Link href={`/${lang}/subjects`}
            className="text-xs font-bold flex items-center gap-1"
            style={{ color: '#475569' }}>
            {t.subjectsAll} <ChevronRight className="w-3.5 h-3.5"/>
          </Link>
        </div>

        <Link href={`/${lang}/subjects`}
          className="db-subj-card group relative overflow-hidden rounded-2xl cursor-pointer block p-8"
          style={{ 
            background:'linear-gradient(135deg,#0f172a,#1e293b,#334155)',
            boxShadow: '0 8px 32px rgba(51,65,85,0.4)'
          }}>
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'28px 28px' }}/>
          
          {/* Decorative icons - simple circles */}
          <div className="absolute right-8 top-8 opacity-20">
            <div className="grid grid-cols-3 gap-3">
              {['⚛️', '🧪', '🔢', '🧬', '💻', '🏛️'].map((emoji, i) => (
                <div key={i} className="w-8 h-8 flex items-center justify-center text-xl">
                  {emoji}
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-6 h-6 text-white"/>
              <span className="text-sm font-bold text-white/60">
                {lang === 'kg' ? '10 предмет' : lang === 'en' ? '10 subjects' : '10 предметов'}
              </span>
            </div>
            <h3 className="text-2xl font-black text-white mb-2">{t.subjectsAll}</h3>
            <p className="text-white/60 text-sm mb-6 max-w-md">
              {lang === 'kg' 
                ? 'Билим дүйнөсүнө кириңиз. Ар бир предмет боюнча интерактивдүү тесттер жана анимациялар.'
                : lang === 'en'
                ? 'Explore the world of knowledge. Interactive quizzes and animations for each subject.'
                : 'Исследуйте мир знаний. Интерактивные тесты и анимации по каждому предмету.'}
            </p>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all group-hover:gap-3"
              style={{ background:'rgba(255,255,255,0.18)' }}>
              {lang === 'kg' ? 'Баардык предметтер' : lang === 'en' ? 'View all subjects' : 'Смотреть все предметы'}
              <ChevronRight className="w-4 h-4"/>
            </div>
          </div>

          {/* Hover shimmer */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl"
            style={{ background:'linear-gradient(135deg,rgba(255,255,255,0.09) 0%,transparent 60%)' }}/>
        </Link>
      </div>

      {/* Recent Badges Section */}
      {!loading && dashboardData?.badges && dashboardData.badges.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(to bottom,#f59e0b,#d97706)' }}/>
              <h2 className="text-base font-black db-text">
                {lang === 'kg' ? 'Менин жетишкендиктерим' : lang === 'en' ? 'My Achievements' : 'Мои достижения'}
              </h2>
            </div>
            <button onClick={() => setActive('achievements')}
              className="text-xs font-bold flex items-center gap-1"
              style={{ color: '#475569' }}>
              {lang === 'kg' ? 'Баарын көрүү' : lang === 'en' ? 'View all' : 'Смотреть все'} <ChevronRight className="w-3.5 h-3.5"/>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {dashboardData.badges.slice(0, 4).map((badge: any) => (
              <div key={badge.id} className="db-card flex flex-col items-center text-center p-4"
                title={pickText(badge.description, lang) || badge.note || undefined}>
                <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-2"
                  style={{ background: badge.color || '#3b82f6' }}>
                  <BadgeIcon icon={badge.icon} className="w-7 h-7 text-white" />
                </div>
                <div className="text-xs font-black db-text">{pickText(badge.name, lang)}</div>
                {badge.note && (
                  <div className="text-[10px] db-muted mt-1 line-clamp-2">{badge.note}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Grades Section */}
      {!loading && dashboardData?.grades?.recent && dashboardData.grades.recent.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(to bottom,#3b82f6,#2563eb)' }}/>
              <h2 className="text-base font-black db-text">
                {lang === 'kg' ? 'Акыркы баалар' : lang === 'en' ? 'Recent Grades' : 'Последние оценки'}
              </h2>
            </div>
            <button onClick={() => setActive('progress')}
              className="text-xs font-bold flex items-center gap-1"
              style={{ color: '#475569' }}>
              {lang === 'kg' ? 'Баарын көрүү' : lang === 'en' ? 'View all' : 'Смотреть все'} <ChevronRight className="w-3.5 h-3.5"/>
            </button>
          </div>
          <div className="space-y-2">
            {dashboardData.grades.recent.slice(0, 3).map((grade: any) => (
              <div key={grade.id} className="db-card">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-sm font-bold db-text">{grade.subject}</div>
                    <div className="text-xs db-muted mt-0.5">
                      {grade.term} • {new Date(grade.gradedAt).toLocaleDateString(lang === 'kg' ? 'ky-KG' : lang === 'en' ? 'en-US' : 'ru-RU')}
                    </div>
                  </div>
                  <div className="flex-shrink-0 ml-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-black text-base"
                      style={{ 
                        background: grade.numericValue >= 4 ? 'rgba(16,185,129,0.15)' : grade.numericValue >= 3 ? 'rgba(251,191,36,0.15)' : 'rgba(239,68,68,0.15)',
                        color: grade.numericValue >= 4 ? '#10b981' : grade.numericValue >= 3 ? '#fbbf24' : '#ef4444'
                      }}>
                      {grade.value}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  /* ── Achievements view ─────────────────────────────────────────────────── */
  const AchievementsView = () => {
    // Для гостей достижения недоступны
    if (!isStudent) {
      return (
        <div className="space-y-5">
          <h2 className="text-xl font-black db-text">{t.nav.achievements}</h2>
          <div className="db-card text-center py-20">
            <div className="text-6xl mb-4">🔒</div>
            <div className="text-lg font-black db-text mb-2">
              {lang === 'kg' ? 'Бул бөлүм жеткиликсиз' : lang === 'en' ? 'This section is not available' : 'Этот раздел недоступен'}
            </div>
            <div className="text-sm db-muted">
              {lang === 'kg' ? 'Бул бөлүм тек окуучулар үчүн' : lang === 'en' ? 'This section is only available for students' : 'Этот раздел доступен только для учеников'}
            </div>
          </div>
        </div>
      )
    }
    
    console.log('[AchievementsView] Rendering with data:', {
      loading,
      badgesCount: dashboardData?.badges?.length || 0,
      badges: dashboardData?.badges,
    })
    
    return (
    <div className="space-y-5">
      <h2 className="text-xl font-black db-text">{t.nav.achievements}</h2>

      {/* XP card */}
      <div className="db-hero rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center text-3xl">🏆</div>
          <div>
            <div className="text-2xl font-black text-white">{xp} {t.xp}</div>
            <div className="text-white/60 text-sm">{lang === 'kg' ? 'Жалпы упайлар' : lang === 'en' ? 'Total XP earned' : 'Всего очков'}</div>
          </div>
        </div>
        {/* XP bar */}
        <div className="h-3 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(100, (xp / 1000) * 100)}%`, background: 'linear-gradient(90deg,#fbbf24,#f97316)' }}/>
        </div>
        <div className="text-white/50 text-xs mt-1">{xp} / 1000 XP</div>
      </div>

      {/* Badges from admin */}
      <div>
        <h3 className="text-sm font-black db-text mb-3">
          {lang === 'kg' ? 'Жетишкендик белгилери' : lang === 'en' ? 'Achievement badges' : 'Значки достижений'}
        </h3>
        {loading ? (
          <div className="db-card text-center py-6">
            <Loader2 className="w-5 h-5 animate-spin mx-auto db-muted" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {(!dashboardData?.badges || dashboardData.badges.length === 0) && (
              <div className="db-card col-span-full text-xs text-center py-6" style={{ color: 'rgba(148,163,184,0.8)' }}>
                {lang === 'kg' ? 'Белгилер азырынча жок' : lang === 'en' ? 'No badges yet' : 'Значков пока нет'}
              </div>
            )}
            {dashboardData?.badges?.map((badge: any) => (
              <div key={badge.id}
                className="db-card flex items-center gap-3"
                title={pickText(badge.description, lang) || badge.note || undefined}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: badge.color || '#3b82f6' }}>
                  <BadgeIcon icon={badge.icon} className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-xs font-black db-text">{pickText(badge.name, lang)}</div>
                  <div className="flex items-center gap-1 text-[10px] mt-0.5" style={{ color: '#10b981' }}>
                    <CheckCircle className="w-3 h-3"/>
                    {lang === 'kg' ? 'Алынды' : lang === 'en' ? 'Earned' : 'Получено'}
                  </div>
                  {badge.note && (
                    <div className="text-[10px] db-muted mt-1 italic">{badge.note}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Regulations from admin */}
      {dashboardData?.regulations && dashboardData.regulations.length > 0 && (
        <div>
          <h3 className="text-sm font-black db-text mb-3">
            {lang === 'kg' ? 'Мектеп регламенттери' : lang === 'en' ? 'School regulations' : 'Регламент школы'}
          </h3>
          <div className="space-y-2">
            {dashboardData.regulations.map((reg: any) => (
              <div key={reg.id} className="db-card">
                <div className="flex items-start gap-2">
                  <div className="text-lg flex-shrink-0">📋</div>
                  <div className="flex-1">
                    <div className="text-sm font-bold db-text">{reg.title}</div>
                    <div className="text-xs db-muted mt-1">{reg.content}</div>
                    {reg.className && (
                      <div className="inline-block text-[10px] font-semibold mt-2 px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>
                        {reg.className}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Behavior notes from admin */}
      {dashboardData?.behaviorNotes && dashboardData.behaviorNotes.length > 0 && (
        <div>
          <h3 className="text-sm font-black db-text mb-3">
            {lang === 'kg' ? 'Жүрүм-турум баамдары' : lang === 'en' ? 'Behavior notes' : 'Заметки о поведении'}
          </h3>
          <div className="space-y-2">
            {dashboardData.behaviorNotes.map((note: any) => (
              <div key={note.id} className="db-card">
                <div className="flex items-start gap-2">
                  <div className="text-lg flex-shrink-0">
                    {note.category === 'positive' ? '⭐' : note.category === 'negative' ? '⚠️' : '📝'}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold db-text">{note.title}</div>
                    {note.description && (
                      <div className="text-xs db-muted mt-1">{note.description}</div>
                    )}
                    <div className="text-[10px] db-muted mt-1">
                      {new Date(note.createdAt).toLocaleDateString(lang === 'kg' ? 'ky-KG' : lang === 'en' ? 'en-US' : 'ru-RU')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
  }

  /* ── Progress view: grades and performance ─────────────────────────────── */
  const ProgressView = () => {
    // Для гостей успеваемость недоступна
    if (!isStudent) {
      return (
        <div className="space-y-5">
          <h2 className="text-xl font-black db-text">{t.nav.progress}</h2>
          <div className="db-card text-center py-20">
            <div className="text-6xl mb-4">🔒</div>
            <div className="text-lg font-black db-text mb-2">
              {lang === 'kg' ? 'Бул бөлүм жеткиликсиз' : lang === 'en' ? 'This section is not available' : 'Этот раздел недоступен'}
            </div>
            <div className="text-sm db-muted">
              {lang === 'kg' ? 'Бул бөлүм тек окуучулар үчүн' : lang === 'en' ? 'This section is only available for students' : 'Этот раздел доступен только для учеников'}
            </div>
          </div>
        </div>
      )
    }
    
    console.log('[ProgressView] Rendering with data:', {
      loading,
      gradesCount: dashboardData?.grades?.recent?.length || 0,
      grades: dashboardData?.grades,
    })
    
    return (
    <div className="space-y-5">
      <h2 className="text-xl font-black db-text">{t.nav.progress}</h2>

      {loading ? (
        <div className="db-card text-center py-12">
          <Loader2 className="w-8 h-8 animate-spin mx-auto db-muted" />
        </div>
      ) : !dashboardData ? (
        <div className="db-card text-center py-12">
          <div className="text-sm db-muted">
            {lang === 'kg' ? 'Маалымат жок' : lang === 'en' ? 'No data available' : 'Нет данных'}
          </div>
        </div>
      ) : (
        <>
          {/* Grade average */}
          {dashboardData.grades && dashboardData.grades.average > 0 && (
            <div className="db-hero rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center">
                  <span className="text-2xl font-black text-white">{dashboardData.grades.average.toFixed(1)}</span>
                </div>
                <div>
                  <div className="text-white/60 text-sm">
                    {lang === 'kg' ? 'Орточо баа' : lang === 'en' ? 'Average grade' : 'Средний балл'}
                  </div>
                  <div className="text-white/50 text-xs">
                    {dashboardData.grades.total} {lang === 'kg' ? 'баа' : lang === 'en' ? 'grades' : 'оценок'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent grades */}
          {dashboardData.grades?.recent && dashboardData.grades.recent.length > 0 && (
            <div>
              <h3 className="text-sm font-black db-text mb-3">
                {lang === 'kg' ? 'Акыркы баалар' : lang === 'en' ? 'Recent grades' : 'Последние оценки'}
              </h3>
              <div className="space-y-2">
                {dashboardData.grades.recent.map((grade: any) => (
                  <div key={grade.id} className="db-card">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-sm font-bold db-text">{grade.subject}</div>
                        <div className="text-xs db-muted mt-0.5">
                          {grade.term} • {new Date(grade.gradedAt).toLocaleDateString(lang === 'kg' ? 'ky-KG' : lang === 'en' ? 'en-US' : 'ru-RU')}
                        </div>
                        {grade.comment && (
                          <div className="text-xs db-muted mt-1 italic">{grade.comment}</div>
                        )}
                      </div>
                      <div className="flex-shrink-0 ml-4">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg"
                          style={{ 
                            background: grade.numericValue >= 4 ? 'rgba(16,185,129,0.15)' : grade.numericValue >= 3 ? 'rgba(251,191,36,0.15)' : 'rgba(239,68,68,0.15)',
                            color: grade.numericValue >= 4 ? '#10b981' : grade.numericValue >= 3 ? '#fbbf24' : '#ef4444'
                          }}>
                          {grade.value}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* No grades message */}
          {(!dashboardData.grades?.recent || dashboardData.grades.recent.length === 0) && (
            <div className="db-card text-center py-12">
              <div className="text-4xl mb-4">📝</div>
              <div className="text-sm font-bold db-text mb-2">
                {lang === 'kg' ? 'Баалар азырынча жок' : lang === 'en' ? 'No grades yet' : 'Оценок пока нет'}
              </div>
              <div className="text-xs db-muted">
                {lang === 'kg' ? 'Мугалим баа койгондо көрүнөт' : lang === 'en' ? 'Grades will appear when teachers assign them' : 'Оценки появятся, когда учителя их выставят'}
              </div>
            </div>
          )}
        </>
      )}
    </div>
    )
  }

  /* ── Profile view ──────────────────────────────────────────────────────── */
  const ProfileView = () => {
    // Для гостей профиль ограничен
    if (!isStudent) {
      return (
        <div className="space-y-5 max-w-lg">
          <h2 className="text-xl font-black db-text">{t.nav.profile}</h2>
          <div className="db-card text-center py-12">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-black text-white"
              style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>
              👤
            </div>
            <div className="font-black text-lg db-text">{userName || 'Гость'}</div>
            <div className="db-muted text-xs mt-0.5">
              {lang === 'kg' ? 'Конок' : lang === 'en' ? 'Guest' : 'Гость'}
            </div>
          </div>
        </div>
      )
    }
    
    // Используем данные из API если есть, иначе из localStorage
    const studentData = dashboardData?.student
    const displayName = studentData?.name || userName
    const studentEmail = dashboardData?.student?.email || localStorage.getItem('bilim_email') || ''
    const studentClass = studentData?.className || '—'
    const studentCode = studentData?.studentCode || '—'

    return (
    <div className="space-y-5 max-w-lg">
      <h2 className="text-xl font-black db-text">{t.nav.profile}</h2>

      <div className="db-card text-center">
        {userAvatar ? (
          <img src={userAvatar} alt={displayName}
            className="w-20 h-20 rounded-2xl mx-auto mb-4 object-cover ring-2 ring-white/20" />
        ) : (
          <div className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-black text-white"
            style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>
            {displayName.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="font-black text-lg db-text">{displayName}</div>
        <div className="db-muted text-xs mt-0.5">
          {lang === 'kg' ? 'Окуучу' : lang === 'en' ? 'Student' : 'Ученик'}
        </div>
        <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-bold"
          style={{ background: 'rgba(71,85,105,0.12)', color: '#475569' }}>
          <Star className="w-3 h-3"/> {xp} {t.xp}
        </div>
      </div>

      <div className="db-card space-y-3">
        {[
          { label: lang === 'kg' ? 'Дареги' : lang === 'en' ? 'Email' : 'Email', val: studentEmail },
          { label: lang === 'kg' ? 'Класс' : lang === 'en' ? 'Class' : 'Класс', val: studentClass },
          { label: lang === 'kg' ? 'Код' : lang === 'en' ? 'Code' : 'Код', val: studentCode },
        ].map(({ label, val }) => (
          <div key={label} className="flex items-center justify-between py-2 border-b last:border-0"
            style={{ borderColor: 'rgba(100,100,120,0.1)' }}>
            <span className="text-sm db-muted">{label}</span>
            <span className="text-sm font-bold db-text">{val}</span>
          </div>
        ))}
      </div>
    </div>
    )
  }

  /* ── Render ──────────────────────────────────────────────────────────────── */
  return (
    <div className="db-root">
      {/* Mobile overlay */}
      {sideOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSideOpen(false)}/>
      )}

      {/* Sidebar — desktop fixed */}
      <div className="hidden lg:flex db-sidebar-wrap">
        {Sidebar({})}
      </div>

      {/* Sidebar — mobile drawer */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 lg:hidden transition-transform duration-300 ${
        sideOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {Sidebar({ mobile: true })}
      </div>

      {/* Main column */}
      <div className="db-main flex flex-col min-h-screen">

        {/* Top header */}
        <header className="db-header sticky top-0 z-30 flex items-center gap-3 px-5 py-3">
          {/* Mobile menu toggle */}
          <button className="lg:hidden p-2 rounded-xl db-text hover:bg-white/5"
            onClick={() => setSideOpen(!sideOpen)}>
            {sideOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
          </button>

          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 db-muted"/>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t.search}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none db-text"
              style={{ background: 'rgba(100,100,120,0.08)', border: '1px solid rgba(100,100,120,0.12)' }}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] db-muted hidden sm:block">Ctrl + K</span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Notifications */}
            <button className="relative p-2 rounded-xl transition-colors hover:bg-white/5">
              <Bell className="w-5 h-5 db-muted"/>
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full text-[9px] font-black text-white flex items-center justify-center"
                style={{ background: '#ef4444' }}>3</span>
            </button>

            {/* XP badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black"
              style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#1c1917' }}>
              <Star className="w-3.5 h-3.5"/>
              {xp} {t.xp}
            </div>

            {/* Avatar */}
            <button onClick={() => setActive('profile')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-colors hover:bg-white/5">
              {userAvatar ? (
                <img src={userAvatar} alt={dashboardData?.student?.name || userName}
                  className="w-8 h-8 rounded-xl object-cover ring-2 ring-white/20 flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>
                  {(dashboardData?.student?.name || userName).slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="hidden sm:block text-left">
                <div className="text-xs font-black db-text">{dashboardData?.student?.name || userName}</div>
                <div className="text-[9px] db-muted">
                  {lang === 'kg' ? 'Окуучу' : lang === 'en' ? 'Student' : 'Ученик'}
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Content + right panel */}
        <div className="flex flex-1 gap-5 px-5 py-5 overflow-hidden">

          {/* Main content */}
          <main className="flex-1 overflow-y-auto">
            {active === 'home'         && HomeView()}
            {active === 'progress'     && ProgressView()}
            {active === 'achievements' && AchievementsView()}
            {active === 'profile'      && ProfileView()}
            {(active === 'path' || active === 'schedule' ||
              active === 'library' || active === 'news' || active === 'map' ||
              active === 'settings') && (
              <div className="text-center py-24">
                <div className="text-5xl mb-4">🚧</div>
                <div className="text-lg font-black db-text mb-2">
                  {lang === 'kg' ? 'Жакында...' : lang === 'en' ? 'Coming soon...' : 'Скоро...'}
                </div>
                <div className="db-muted text-sm">
                  {lang === 'kg' ? 'Бул бөлүм иштелип жатат' : lang === 'en' ? 'This section is in development' : 'Этот раздел в разработке'}
                </div>
              </div>
            )}
          </main>

          {/* Right panel */}
          <aside className="hidden xl:flex flex-col gap-4 w-[260px] min-w-[260px]">

            {/* AI Chat */}
            <MiniAIChat lang={lang}/>

            {/* Quick actions */}
            <div className="db-card">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-4 h-4" style={{ color: '#f59e0b' }}/>
                <div className="text-sm font-black db-text">{t.quick.title}</div>
              </div>
              <div className="space-y-1.5">
                {quickActions.map(({ icon: Icon, label, href }) => (
                  <Link key={label} href={href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:scale-[1.02]"
                    style={{ background: 'rgba(51,65,85,0.06)', border: '1px solid rgba(51,65,85,0.08)' }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg,#334155,#475569)' }}>
                      <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2}/>
                    </div>
                    <span className="text-xs font-semibold db-text">{label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* School card */}
            <div className="db-card overflow-hidden">
              <div className="relative rounded-xl overflow-hidden mb-3" style={{ height: 100 }}>
                {/* School illustration */}
                <div className="absolute inset-0 flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg,#1a2744,#243358)' }}>
                  <svg viewBox="0 0 200 100" fill="none" className="w-full h-full">
                    <rect x="40" y="30" width="120" height="60" fill="#2e4175" opacity="0.9"/>
                    <polygon points="40,30 100,8 160,30" fill="#1a2744"/>
                    <rect x="85" y="55" width="30" height="35" fill="#1a2744" opacity="0.8"/>
                    {[[55,45,15,20],[120,45,15,20],[55,70,20,15],[120,70,20,15]].map(([x,y,w,h],i)=>(
                      <rect key={i} x={x} y={y} width={w} height={h} rx="2"
                        fill="#c4a882" opacity="0.4"/>
                    ))}
                    <circle cx="100" cy="22" r="5" fill="#fbbf24" opacity="0.7"/>
                    {[[20,80],[175,75],[10,90],[190,88]].map(([x,y],i)=>(
                      <circle key={i} cx={x} cy={y} r={3} fill="#2d5a2d" opacity="0.6"/>
                    ))}
                  </svg>
                </div>
                <div className="absolute bottom-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}>
                  <MapPin className="w-3 h-3 text-white/80"/>
                  <span className="text-[10px] font-bold text-white/90">{t.school}</span>
                </div>
              </div>
              <div className="text-xs font-bold db-text">{t.school}</div>
              <div className="text-[10px] db-muted mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3"/>
                {t.address}
              </div>
            </div>

          </aside>
        </div>
      </div>
    </div>
  )
}
