'use client'

import { useCabinet } from '../cabinet'
import { 
  User, Calendar, Target, Award, 
  Users, BookOpen, Globe, Lightbulb,
  GraduationCap, Trophy, Building2
} from 'lucide-react'

const T = {
  ru: {
    title: 'О школе',
    subtitle: 'Узнайте больше о Bilimjolu',
    director: {
      title: 'Директор',
      name: 'Касымбекова Гулай Толобаевна',
      experience: 'Опыт работы: 20+ лет',
      description: 'Педагог с международными сертификатами и богатым опытом управления образовательными учреждениями.'
    },
    founded: {
      title: 'Год основания',
      year: '2010 год',
      description: 'Более 13 лет качественного образования'
    },
    methodology: {
      title: 'Наша методика',
      approach: 'Инновационный подход',
      description: 'Развитие логического мышления и творческих способностей'
    },
    achievements: {
      title: 'Наш девиз',
      graduates: 'Тамырыбыз — нарк',
      university: 'Келечек — билимде!'
    },
    whyUs: {
      title: 'Почему выбирают нас?',
      teachers: {
        title: 'Квалифицированные учителя',
        desc: 'Опытные педагоги с любовью к детям'
      },
      equipment: {
        title: 'Современная программа',
        desc: 'Инновационные методы обучения'
      },
      programs: {
        title: 'Малые классы',
        desc: 'Индивидуальный подход к каждому ребенку'
      }
    },
    stats: {
      students: 'Учеников',
      teachers: 'Учителей',
      subjects: 'Предметов',
      years: 'Лет опыта'
    },
    mission: {
      title: 'Наша миссия',
      text1: 'Билим жолу мектеби — толку менен кыргыз тилинде билим берген, улуттук баалулуктарды баркташан мектеп!',
      text2: 'Баарынан мааний, балдардын ар бир көндүлүк жетишүү үчүн, жакшы окууну умут кылуу үчүн, эң-жөкөри сүрөөй, улуттук баалулуктарды урматташ эле, Мектеп аны менен менен кошоруу бизнерди таркээлоо.',
      text3: 'Ар бир бала өздүрүк улуулук тиринер, тарбиятта жана маданияттын таамийн, өлкөнө кадамат көрсөтүүгө улгулуп чоңоюшүт.'
    }
  },
  kg: {
    title: 'Мектеп жөнүндө',
    subtitle: 'Bilimjolu жөнүндө көбүрөөк билиңиз',
    director: {
      title: 'Директор',
      name: 'Касымбекова Гулай Толобаевна',
      experience: 'Иш тажрыйбасы: 20+ жыл',
      description: 'Эл аралык сертификаттары бар жана билим берүү мекемелерин башкаруудагы бай тажрыйбасы бар педагог.'
    },
    founded: {
      title: 'Негизделген жылы',
      year: '2010-жыл',
      description: '13 жылдан ашык сапаттуу билим берүү'
    },
    methodology: {
      title: 'Биздин методика',
      approach: 'Инновациялык мамиле',
      description: 'Логикалык ой жүгүртүү жана чыгармачылык жөндөмдөрдү өнүктүрүү'
    },
    achievements: {
      title: 'Биздин ураан',
      graduates: 'Тамырыбыз — наркта',
      university: 'Келечек — билимде!'
    },
    whyUs: {
      title: 'Эмне үчүн бизди тандашат?',
      teachers: {
        title: 'Квалификациялуу мугалимдер',
        desc: 'Балдарды сүйгөн тажрыйбалуу педагогдор'
      },
      equipment: {
        title: 'Заманбап программа',
        desc: 'Инновациялык окутуу ыкмалары'
      },
      programs: {
        title: 'Кичинекей класстар',
        desc: 'Ар бир балага жеке мамиле'
      }
    },
    stats: {
      students: 'Окуучулар',
      teachers: 'Мугалимдер',
      subjects: 'Сабактар',
      years: 'Жыл тажрыйба'
    }
  },
  en: {
    title: 'About School',
    subtitle: 'Learn more about Bilimjolu',
    director: {
      title: 'Director',
      name: 'Kasymbekova Gulay Tolobaevna',
      experience: 'Experience: 20+ years',
      description: 'An educator with international certificates and extensive experience in managing educational institutions.'
    },
    founded: {
      title: 'Year Founded',
      year: '2010',
      description: 'More than 13 years of quality education'
    },
    methodology: {
      title: 'Our Methodology',
      approach: 'Innovative approach',
      description: 'Development of logical thinking and creative abilities'
    },
    achievements: {
      title: 'Our Motto',
      graduates: 'Roots are honor',
      university: 'Future is in knowledge!'
    },
    whyUs: {
      title: 'Why choose us?',
      teachers: {
        title: 'Qualified teachers',
        desc: 'Experienced educators who love children'
      },
      equipment: {
        title: 'Modern curriculum',
        desc: 'Innovative teaching methods'
      },
      programs: {
        title: 'Small classes',
        desc: 'Individual approach to each child'
      }
    },
    stats: {
      students: 'Students',
      teachers: 'Teachers',
      subjects: 'Subjects',
      years: 'Years of experience'
    }
  }
} as const

export default function AboutPage() {
  const { lang, th } = useCabinet()
  const t = T[lang]

  const stats = [
    { icon: Users, value: '1,250', label: t.stats.students, color: '#06b6d4' },
    { icon: GraduationCap, value: '45', label: t.stats.teachers, color: '#10b981' },
    { icon: BookOpen, value: '10', label: t.stats.subjects, color: '#f59e0b' },
    { icon: Building2, value: '8+', label: t.stats.years, color: '#8b5cf6' },
  ]

  const infoCards = [
    {
      icon: User,
      emoji: '👨‍💼',
      title: t.director.title,
      primary: t.director.name,
      secondary: t.director.experience,
      description: t.director.description,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    {
      icon: Calendar,
      emoji: '📅',
      title: t.founded.title,
      primary: t.founded.year,
      secondary: t.founded.description,
      description: '',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    },
    {
      icon: Target,
      emoji: '🎯',
      title: t.methodology.title,
      primary: t.methodology.approach,
      secondary: t.methodology.description,
      description: '',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    {
      icon: Award,
      emoji: '🌟',
      title: t.achievements.title,
      primary: t.achievements.graduates,
      secondary: t.achievements.university,
      description: '',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    },
  ]

  const whyUsCards = [
    {
      icon: GraduationCap,
      emoji: '🎓',
      title: t.whyUs.teachers.title,
      description: t.whyUs.teachers.desc,
      color: '#667eea',
    },
    {
      icon: Lightbulb,
      emoji: '💻',
      title: t.whyUs.equipment.title,
      description: t.whyUs.equipment.desc,
      color: '#f093fb',
    },
    {
      icon: Globe,
      emoji: '🌍',
      title: t.whyUs.programs.title,
      description: t.whyUs.programs.desc,
      color: '#4facfe',
    },
  ]

  return (
    <div className="min-h-full pb-10">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl mb-6"
        style={{ background: 'linear-gradient(135deg,#0f172a,#1e293b,#334155)', minHeight: 200 }}>
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'28px 28px' }}/>
        
        {/* Decorative circles */}
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/[0.04] pointer-events-none"/>
        <div className="absolute -left-10 bottom-0 w-40 h-40 rounded-full bg-white/[0.03] pointer-events-none"/>

        {/* Content */}
        <div className="relative z-10 px-8 py-12">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center overflow-hidden bg-white shadow-xl">
              <img src="/bilimjolu-logo.svg" alt="Bilimjolu" className="w-full h-full object-cover"/>
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">{t.title}</h1>
              <p className="text-white/60 text-sm mt-1">{t.subtitle}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {stats.map(({ icon: Icon, value, label, color }) => (
          <div key={label} className="flex flex-col items-center gap-2 p-4 rounded-2xl"
            style={{ background: th.card, border: `1px solid ${th.cardBorder}` }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: `${color}18` }}>
              <Icon className="w-6 h-6" style={{ color }}/>
            </div>
            <div className="text-2xl font-black" style={{ color: th.text }}>{value}</div>
            <div className="text-xs text-center" style={{ color: th.muted }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Main Info Cards */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        {infoCards.map((card) => (
          <div key={card.title} className="relative overflow-hidden rounded-2xl p-6"
            style={{ background: card.gradient }}>
            {/* Pattern overlay */}
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)', backgroundSize:'20px 20px' }}/>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="text-3xl">{card.emoji}</div>
                <h3 className="text-lg font-black text-white">{card.title}</h3>
              </div>
              <p className="text-xl font-bold text-white mb-1">{card.primary}</p>
              <p className="text-sm text-white/80 mb-2">{card.secondary}</p>
              {card.description && (
                <p className="text-xs text-white/70 leading-relaxed">{card.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Why Us Section */}
      <div className="rounded-2xl p-6 mb-6"
        style={{ background: th.card, border: `1px solid ${th.cardBorder}` }}>
        <h2 className="text-xl font-black mb-4 flex items-center gap-2" style={{ color: th.text }}>
          <Trophy className="w-6 h-6" style={{ color: '#f59e0b' }}/>
          {t.whyUs.title}
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {whyUsCards.map((card) => (
            <div key={card.title} className="p-5 rounded-xl"
              style={{ background: th.input, border: `1px solid ${th.inputBorder}` }}>
              <div className="text-4xl mb-3">{card.emoji}</div>
              <h4 className="font-bold mb-2" style={{ color: th.text }}>{card.title}</h4>
              <p className="text-sm" style={{ color: th.muted }}>{card.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer note */}
      <div className="text-center p-6 rounded-2xl"
        style={{ background: th.card, border: `1px solid ${th.cardBorder}` }}>
        <p className="text-sm" style={{ color: th.muted }}>
          🏫 Bilimjolu · {lang === 'kg' ? 'Жеке мектеп Бишкекте' : lang === 'en' ? 'Private School in Bishkek' : 'Частная школа в Бишкеке'}
        </p>
        <p className="text-xs mt-2" style={{ color: th.muted }}>
          {lang === 'kg' ? 'Оку. Өс. Көбүрөөк жетише бер!' : lang === 'en' ? 'Learn. Grow. Achieve more!' : 'Учись. Развивайся. Достигай большего!'}
        </p>
      </div>
    </div>
  )
}
