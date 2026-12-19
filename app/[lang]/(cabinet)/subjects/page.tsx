'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  Search, Star, ChevronRight, Trophy,
  Zap, BookOpen, Leaf, Cpu,
} from 'lucide-react'
import { SUBJECTS } from '@/lib/subject-config'
import { useCabinet } from '../cabinet'
import { SubjectIllustration } from '@/app/components/subjects/SubjectIllustration'

type Locale   = 'ru' | 'kg' | 'en'
type Category = 'all' | 'exact' | 'humanitarian' | 'natural' | 'tech'

/* ── i18n ─────────────────────────────────────────────────────── */
const T = {
  ru: {
    back:       'На главную',
    title:      'Выберите предмет',
    subtitle:   'Погрузитесь в мир знаний и откройте новые возможности!',
    search:     'Поиск предмета...',
    questions:  'вопросов',
    all:        'Все предметы',
    exact:      'Точные науки',
    humanitarian:'Гуманитарные',
    natural:    'Естественные',
    tech:       'Технологии',
    notFound:   'Предметы не найдены',
    xp:         'XP',
    motto:      'Изучай предметы, зарабатывай XP и достигай новых высот!',
    progress:   'Мой прогресс',
    level:      'Ур. 1–4',
  },
  kg: {
    back:       'Башкы бет',
    title:      'Предмет тандаңыз',
    subtitle:   'Билим дүйнөсүнө кириңиз жана жаңы мүмкүнчүлүктөрдү ачыңыз!',
    search:     'Предмет издөө...',
    questions:  'суроо',
    all:        'Бардык предметтер',
    exact:      'Так илимдер',
    humanitarian:'Гуманитардык',
    natural:    'Жаратылыш',
    tech:       'Технологиялар',
    notFound:   'Предметтер табылган жок',
    xp:         'XP',
    motto:      'Предметтерди үйрөн, XP топто жана жаңы бийиктиктерге жет!',
    progress:   'Менин прогрессим',
    level:      'Дең. 1–4',
  },
  en: {
    back:       'Home',
    title:      'Choose a Subject',
    subtitle:   'Dive into the world of knowledge and unlock new possibilities!',
    search:     'Search subjects...',
    questions:  'questions',
    all:        'All Subjects',
    exact:      'Exact Sciences',
    humanitarian:'Humanities',
    natural:    'Natural Sciences',
    tech:       'Technology',
    notFound:   'No subjects found',
    xp:         'XP',
    motto:      'Study subjects, earn XP and reach new heights!',
    progress:   'My Progress',
    level:      'Lv. 1–4',
  },
}

const CAT_ICONS: Record<Category, React.ElementType> = {
  all: BookOpen, exact: Zap, humanitarian: BookOpen, natural: Leaf, tech: Cpu,
}

/* ════════════════════════════════════════════════════════════════
   SUBJECT CARD
════════════════════════════════════════════════════════════════ */
function SubjectCard({
  subject, lang, index,
}: { subject: typeof SUBJECTS[0]; lang: Locale; index: number }) {
  const { code, cardGradient, colors, names, tagline } = subject
  const t = T[lang]

  return (
    <Link
      href={`/${lang}/subjects/${code}`}
      className="subjects-card group relative flex flex-col h-full overflow-hidden rounded-2xl cursor-pointer"
      style={{
        background:  cardGradient,
        boxShadow:   `0 8px 32px ${colors.glow}`,
        animationDelay: `${index * 55}ms`,
      }}
    >
      {/* Level badge */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5
        bg-white/15 backdrop-blur-sm rounded-full px-2.5 py-1">
        <span className="text-[10px] font-bold text-white/90">{t.level}</span>
      </div>

      {/* Glow orb */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full
        blur-2xl opacity-35 pointer-events-none"
        style={{ background: colors.glow }}/>

      {/* Illustration */}
      <div className="relative mx-auto mt-6 w-28 h-28 flex-shrink-0 z-10
        drop-shadow-lg group-hover:scale-108 transition-transform duration-300">
        <SubjectIllustration code={code}/>
      </div>

      {/* Text */}
      <div className="relative z-10 p-4 pt-2 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-white font-black text-base leading-tight">{names[lang]}</h3>
          <p className="text-white/60 text-xs mt-1 leading-snug line-clamp-2 min-h-[2lh]">{tagline[lang]}</p>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-white/45 text-xs">10 {t.questions}</span>
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center
            group-hover:bg-white/35 group-hover:scale-110 transition-all duration-200">
            <ChevronRight className="w-4 h-4 text-white" strokeWidth={2.5}/>
          </div>
        </div>
      </div>

      {/* Hover shimmer */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100
        transition-opacity duration-300 pointer-events-none rounded-2xl"
        style={{ background:'linear-gradient(135deg,rgba(255,255,255,0.09) 0%,transparent 60%)' }}/>
    </Link>
  )
}

/* ════════════════════════════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════════════════════════════ */
export default function SubjectsPage() {
  const params   = useParams()
  const lang     = ((params?.lang as string) ?? 'ru') as Locale
  const t        = T[lang]
  const { th }   = useCabinet()

  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState<Category>('all')
  const [score,    setScore]    = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void Promise.resolve().then(() => {
      const saved = localStorage.getItem('bilim_total_score')
      if (saved) setScore(parseInt(saved, 10))
    })
  }, [])

  const filtered = SUBJECTS.filter(s => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      s.names.ru.toLowerCase().includes(q)   ||
      s.names[lang].toLowerCase().includes(q) ||
      s.tagline[lang].toLowerCase().includes(q)
    return matchSearch && (category === 'all' || s.category === category)
  })

  const catKeys: Category[] = ['all','exact','humanitarian','natural','tech']

  // Background based on theme
  const bgDark = 'linear-gradient(135deg,#0a0618 0%,#140d30 35%,#0d1830 65%,#080f20 100%)'
  const bgLight = 'linear-gradient(135deg,#fef3c7 0%,#fde047 35%,#facc15 65%,#eab308 100%)'
  const currentBg = th.bg === '#0d0d1a' ? bgDark : bgLight
  const isLightTheme = th.bg !== '#0d0d1a'

  return (
    <div className="subjects-page min-h-screen"
      style={{ background: currentBg }}>

      {/* ── Fixed starfield ─────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{zIndex:0}} aria-hidden="true">
        {Array.from({length:70}).map((_,i)=>(
          <div key={i} className="subjects-star absolute rounded-full bg-white"
            style={{
              width:  i%7===0?3:i%4===0?2:1,
              height: i%7===0?3:i%4===0?2:1,
              top:    `${(i*17+11)%100}%`,
              left:   `${(i*23+7)%100}%`,
              opacity: 0.06+(i%6)*0.07,
              animationDelay:`${i*0.14}s`,
            }}/>
        ))}
      </div>

      {/* ── Ambient orbs ────────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none" style={{zIndex:0}} aria-hidden="true">
        <div className="subj-orb subj-orb-a"/>
        <div className="subj-orb subj-orb-b"/>
        <div className="subj-orb subj-orb-c"/>
      </div>

      {/* ── Content ─────────────────────────────────────────────── */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 sm:py-10">

        {/* ── HEADER ──────────────────────────────────────────── */}
        <div className="mb-8 transition-all duration-700 opacity-100 translate-y-0">

          {/* Title row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
            <div>
              {/* Animated gradient title */}
              <h1 className={`subjects-title text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight ${isLightTheme ? 'text-gray-900' : ''}`}>
                {t.title}
              </h1>
              <p className={`mt-2 text-sm sm:text-base max-w-md ${isLightTheme ? 'text-gray-700' : 'text-white/50'}`}>{t.subtitle}</p>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Search */}
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${isLightTheme ? 'text-gray-600' : 'text-white/35'}`}/>
                <input
                  ref={inputRef}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={t.search}
                  className={`pl-9 pr-4 py-2.5 rounded-full text-sm outline-none transition-all w-44 sm:w-56 focus:w-56 sm:focus:w-64 ${
                    isLightTheme 
                      ? 'text-gray-900 placeholder-gray-500 bg-white/60 border border-gray-300' 
                      : 'text-white placeholder-white/35 border border-white/14'
                  }`}
                  style={!isLightTheme ? {
                    background: 'rgba(255,255,255,0.08)',
                    backdropFilter: 'blur(12px)',
                  } : {}}
                  onFocus={e=>(e.target as HTMLInputElement).style.borderColor= isLightTheme ? '#94a3b8' : 'rgba(71,85,105,0.6)'}
                  onBlur={e=>(e.target as HTMLInputElement).style.borderColor= isLightTheme ? '#d1d5db' : 'rgba(255,255,255,0.14)'}
                />
              </div>

              {/* XP badge */}
              <div className="subj-xp-badge flex items-center gap-2 px-4 py-2.5 rounded-full font-black text-sm"
                style={{ background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'#1c1917' }}>
                <Star className="w-4 h-4" strokeWidth={2.5}/>
                {score} {t.xp}
              </div>
            </div>
          </div>

          {/* Category filters */}
          <div className="flex gap-2 flex-wrap">
            {catKeys.map(cat => {
              const CatIcon = CAT_ICONS[cat]
              const labels: Record<Category, string> = {
                all: t.all, exact: t.exact,
                humanitarian: t.humanitarian, natural: t.natural, tech: t.tech,
              }
              const active = category === cat
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className="subj-filter-btn flex items-center gap-1.5 px-4 py-2 rounded-full
                    text-sm font-semibold transition-all duration-200 hover:scale-105"
                  style={active
                    ? { background:'linear-gradient(135deg,#475569,#334155)', color:'white',
                        boxShadow:'0 4px 18px rgba(71,85,105,0.5)', border:'1px solid transparent' }
                    : isLightTheme
                      ? { background:'rgba(255,255,255,0.7)', color:'#374151',
                          border:'1px solid rgba(0,0,0,0.15)' }
                      : { background:'rgba(255,255,255,0.07)', color:'rgba(255,255,255,0.6)',
                          border:'1px solid rgba(255,255,255,0.11)' }}
                >
                  <CatIcon className="w-3.5 h-3.5"/>
                  {labels[cat]}
                </button>
              )
            })}
          </div>
        </div>

        {/* ── SUBJECT GRID ────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((subject, i) => (
            <div key={subject.code} className="subjects-card-wrapper h-full" style={{animationDelay:`${i*55}ms`}}>
              <SubjectCard subject={subject} lang={lang} index={i}/>
            </div>
          ))}
        </div>

        {/* ── EMPTY STATE ─────────────────────────────────────── */}
        {filtered.length === 0 && (
          <div className={`text-center py-28 ${isLightTheme ? 'text-gray-600' : 'text-white/40'}`}>
            <div className="text-6xl mb-4 select-none">🔍</div>
            <p className="text-lg font-black">{t.notFound}</p>
          </div>
        )}

        {/* ── FOOTER STRIP ────────────────────────────────────── */}
        <div className="mt-10 relative overflow-hidden rounded-2xl px-6 py-5
          flex items-center justify-between gap-4"
          style={{
            background: isLightTheme 
              ? 'linear-gradient(135deg,rgba(255,255,255,0.8),rgba(254,243,199,0.6))'
              : 'linear-gradient(135deg,rgba(51,65,85,0.18),rgba(71,85,105,0.12))',
            border: isLightTheme ? '1px solid rgba(0,0,0,0.1)' : '1px solid rgba(71,85,105,0.25)',
          }}>
          {/* glow */}
          <div className="absolute -left-10 top-0 bottom-0 w-40 pointer-events-none"
            style={{ background: isLightTheme 
              ? 'radial-gradient(ellipse at left,rgba(234,179,8,0.15),transparent)'
              : 'radial-gradient(ellipse at left,rgba(51,65,85,0.2),transparent)' }}/>
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background:'linear-gradient(135deg,#f59e0b,#d97706)' }}>
              <Trophy className="w-4 h-4 text-white"/>
            </div>
            <span className={`text-sm font-medium ${isLightTheme ? 'text-gray-800' : 'text-white/70'}`}>{t.motto}</span>
          </div>
          <div className="relative z-10 flex items-center gap-2 px-4 py-2.5 rounded-xl
            text-sm font-black text-white transition-all hover:scale-105 active:scale-95 flex-shrink-0"
            style={{ background:'rgba(71,85,105,0.5)', border:'1px solid rgba(71,85,105,0.3)' }}>
            <Star className="w-4 h-4 text-yellow-400"/>
            {score} {t.xp}
          </div>
        </div>

      </div>
    </div>
  )
}
