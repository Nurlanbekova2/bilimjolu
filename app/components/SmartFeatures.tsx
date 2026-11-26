import React from 'react'
import AIChat from './AIChat'
import ScrollReveal from './ScrollReveal'
import {
  Brain, Trophy, BookMarked, BarChart3, Zap,
  TrendingUp, Star, Users, Bell,
} from 'lucide-react'
import type { Locale } from '@/app/i18n/config'

const COPY: Record<Locale, {
  ai: { badge: string; title: string; description: string; roles: { role: string; desc: string }[] }
  prediction: {
    badge: string
    title: string
    description: string
    bullets: string[]
    indicators: string[]
    analyticsTitle: string
    forecast: string
    monitoringTitle: string
    riskSuffix: string
    predictions: { risk: string; description: string }[]
  }
  portfolio: {
    badge: string
    title: string
    description: string
    classLabel: string
    skillsHeading: string
    skills: string[]
    achievementsHeading: string
    achievements: { title: string; description: string }[]
    timelineHeading: string
    timeline: string[]
  }
  gamification: {
    badge: string
    title: string
    description: string
    badgeHeading: string
    badges: { name: string; description: string }[]
    earned: string
    levelTitle: string
    levelProgress: string
    leaderboardTitle: string
    gradeSuffix: string
    pointsLabel: string
    dailyTitle: string
    tasks: string[]
  }
  notifications: {
    badge: string
    title: string
    description: string
    phoneTitle: string
    events: string[]
    features: string[]
  }
}> = {
  ru: {
    ai: {
      badge: 'ИИ-помощник школы',
      title: 'Встроенный ИИ-помощник',
      description: 'Помощник отвечает на учебные вопросы и объясняет темы с помощью Google Gemini.',
      roles: [
        { role: 'Графики функций', desc: 'Пошаговое объяснение построения графика линейной функции.' },
        { role: 'Арифметика', desc: 'Решение простых примеров и объяснение деления на ноль.' },
        { role: 'Gemini', desc: 'Ответы на учебные и общие вопросы с помощью Google Gemini.' },
        { role: 'Свободный диалог', desc: 'Можно задавать вопросы на русском, кыргызском и английском.' },
      ],
    },
    prediction: {
      badge: 'Умный анализ успеваемости',
      title: 'Раннее выявление учебных трудностей',
      description: 'ИИ анализирует оценки, посещаемость и выполнение домашних заданий — и заблаговременно сообщает учителю о рисках.',
      bullets: [
        'Автоматический мониторинг каждого ученика',
        'Уведомления классному руководителю',
        'Персональные рекомендации по поддержке',
        'Графики динамики успеваемости по месяцам',
        'Сравнение с классом и предыдущими периодами',
      ],
      indicators: ['Успеваемость', 'Посещаемость', 'Дз выполнено', 'Вовлечённость'],
      analyticsTitle: 'Аналитика класса 9А',
      forecast: 'Прогноз на основе данных за 3 месяца',
      monitoringTitle: 'Мониторинг учеников',
      riskSuffix: 'риск',
      predictions: [
        { risk: 'низкий', description: 'Стабильная успеваемость' },
        { risk: 'средний', description: 'Снизилась посещаемость' },
        { risk: 'высокий', description: 'Требует внимания учителя' },
      ],
    },
    portfolio: {
      badge: 'Цифровое портфолио ученика',
      title: 'Цифровое портфолио ученика',
      description: 'Персональная история достижений, навыков и академического прогресса каждого ученика',
      classLabel: 'класс',
      skillsHeading: 'Навыки и компетенции',
      skills: ['Математика', 'Программирование', 'Английский', 'Физика'],
      achievementsHeading: 'Достижения и награды',
      achievements: [
        { title: 'Олимпиада по математике', description: '1 место · Городской тур' },
        { title: 'Хакатон CodeKG', description: '2 место · Команда из 4' },
        { title: 'Сертификат IELTS', description: 'Band 6.5' },
        { title: 'Конкурс рисования', description: '1 место · Региональный' },
      ],
      timelineHeading: 'Мой путь к успеху',
      timeline: [
        'Поступил в Bilimjolu',
        'Первое место на олимпиаде',
        'Участник хакатона CodeKG',
        'Получил IELTS 6.5',
        'Выпускные экзамены',
      ],
    },
    gamification: {
      badge: 'Игровое обучение',
      title: 'Учёба — это игра',
      description: 'XP, уровни, достижения и рейтинги превращают обучение в захватывающее приключение',
      badgeHeading: 'Значки достижений',
      badges: [
        { name: 'Отличник', description: 'Средний балл 5.0' },
        { name: '100% заданий', description: 'Все дз выполнены' },
        { name: '30 дней подряд', description: 'Серия посещений' },
        { name: 'Олимпиец', description: '1 место на олимпиаде' },
        { name: 'Командный игрок', description: 'Участие в 5 проектах' },
        { name: 'Первопроходец', description: 'Первый в рейтинге' },
      ],
      earned: 'Получено',
      levelTitle: 'Уровень 12 · Исследователь',
      levelProgress: '4 850 / 5 000 XP до уровня 13',
      leaderboardTitle: 'Рейтинг учеников',
      gradeSuffix: 'класс',
      pointsLabel: 'очки',
      dailyTitle: 'Ежедневные задания',
      tasks: [
        'Выполнить домашнее задание',
        'Прочитать материал урока',
        'Ответить на 5 вопросов теста',
      ],
    },
    notifications: {
      badge: 'Уведомления для родителей',
      title: 'Всегда знайте, что происходит с вашим ребёнком',
      description: 'Автоматические уведомления в Telegram, Push и Email — ни одно важное событие не останется незамеченным.',
      phoneTitle: 'Уведомления родителя',
      events: [
        'Ребёнок пришёл в школу',
        'Новая оценка: Математика 5',
        'Добавлено домашнее задание',
        'Оплата за февраль принята',
        'Ребёнок вышел из школы',
      ],
      features: [
        'Приход и уход из школы',
        'Новые оценки мгновенно',
        'Домашние задания',
        'Пропуски занятий',
        'Статусы платежей',
        'Экзамены и мероприятия',
      ],
    },
  },
  kg: {
    ai: {
      badge: 'Мектептин ИИ жардамчысы',
      title: 'Камтылган ИИ жардамчысы',
      description: 'Жардамчы окуу суроолоруна жооп берип, графиктерди түшүндүрүп, жөнөкөй мисалдарды чыгарат.',
      roles: [
        { role: 'Функциялардын графиги', desc: 'Сызыктуу функциянын графигин курууну кадам сайын түшүндүрөт.' },
        { role: 'Арифметика', desc: 'Жөнөкөй мисалдарды чыгарып, нөлгө бөлүүнү түшүндүрөт.' },
        { role: 'Gemini', desc: 'Google Gemini көмүгүндө окуу жана жалпы суроолорго жооп берет.' },
        { role: 'Эркин диалог', desc: 'Кыргызча, орусча жана англисче суроолор берилсе болот.' },
      ],
    },
    prediction: {
      badge: 'Окуудагы жетишүүнү талдоо',
      title: 'Окуудагы кыйынчылыктарды эрте аныктоо',
      description: 'ИИ бааларды, сабакка катышууну жана үй тапшырмаларын талдап, мугалимге мүмкүн болгон тобокелдиктерди алдын ала билдирет.',
      bullets: [
        'Ар бир окуучуну автоматтык көзөмөлдөө',
        'Класс жетекчисине билдирүүлөр',
        'Колдоо боюнча жеке сунуштар',
        'Айлар боюнча жетишүүнүн өзгөрүү графиктери',
        'Класс жана мурунку мезгилдер менен салыштыруу',
      ],
      indicators: ['Жетишүү', 'Сабакка катышуу', 'Үй тапшырмасы', 'Активдүүлүк'],
      analyticsTitle: '9А классынын аналитикасы',
      forecast: '3 айлык маалыматтардын негизиндеги божомол',
      monitoringTitle: 'Окуучуларга көз салуу',
      riskSuffix: 'тобокелдик',
      predictions: [
        { risk: 'төмөн', description: 'Жетишүүсү туруктуу' },
        { risk: 'орточо', description: 'Сабакка катышуусу төмөндөдү' },
        { risk: 'жогору', description: 'Мугалимдин көңүл буруусу керек' },
      ],
    },
    portfolio: {
      badge: 'Окуучунун санарип портфолиосу',
      title: 'Окуучунун санарип портфолиосу',
      description: 'Ар бир окуучунун жетишкендиктери, көндүмдөрү жана окуудагы өсүшү тууралуу жеке тарых.',
      classLabel: 'класс',
      skillsHeading: 'Көндүмдөр жана компетенциялар',
      skills: ['Математика', 'Программалоо', 'Англис тили', 'Физика'],
      achievementsHeading: 'Жетишкендиктер жана сыйлыктар',
      achievements: [
        { title: 'Математика олимпиадасы', description: '1-орун · Шаардык баскыч' },
        { title: 'CodeKG хакатону', description: '2-орун · 4 адамдан турган топ' },
        { title: 'IELTS сертификаты', description: 'Band 6.5' },
        { title: 'Сүрөт тартуу сынагы', description: '1-орун · Аймактык баскыч' },
      ],
      timelineHeading: 'Ийгиликке карай жолум',
      timeline: [
        'Bilimjolu мектебине кабыл алынды',
        'Олимпиадада биринчи орун',
        'CodeKG хакатонунун катышуучусу',
        'IELTS 6.5 алды',
        'Бүтүрүү экзамендери',
      ],
    },
    gamification: {
      badge: 'Оюн аркылуу окуу',
      title: 'Окуу — бул оюн',
      description: 'XP, деңгээлдер, жетишкендиктер жана рейтингдер окууну кызыктуу укмуштуу окуяга айлантат.',
      badgeHeading: 'Жетишкендик белгилери',
      badges: [
        { name: 'Эң жакшы окуучу', description: 'Орточо баа 5.0' },
        { name: '100% тапшырма', description: 'Бардык үй тапшырмалар аткарылды' },
        { name: '30 күн катары менен', description: 'Сабакка үзгүлтүксүз катышуу' },
        { name: 'Олимпиадачы', description: 'Олимпиадада 1-орун' },
        { name: 'Команда оюнчусу', description: '5 долбоорго катышты' },
        { name: 'Жаңычыл', description: 'Рейтингде биринчи' },
      ],
      earned: 'Алынды',
      levelTitle: '12-деңгээл · Изилдөөчү',
      levelProgress: '13-деңгээлге чейин 4 850 / 5 000 XP',
      leaderboardTitle: 'Окуучулардын рейтинги',
      gradeSuffix: 'класс',
      pointsLabel: 'упай',
      dailyTitle: 'Күнүмдүк тапшырмалар',
      tasks: [
        'Үй тапшырмасын аткаруу',
        'Сабактын материалын окуу',
        'Тесттин 5 суроосуна жооп берүү',
      ],
    },
    notifications: {
      badge: 'Ата-энелер үчүн билдирүүлөр',
      title: 'Балаңыздын мектептеги абалынан ар дайым кабардар болуңуз',
      description: 'Telegram, Push жана Email аркылуу автоматтык билдирүүлөр — маанилүү окуялар көз жаздымда калбайт.',
      phoneTitle: 'Ата-энелер үчүн билдирүүлөр',
      events: [
        'Бала мектепке келди',
        'Жаңы баа: Математика 5',
        'Үй тапшырмасы кошулду',
        'Февраль айынын төлөмү кабыл алынды',
        'Бала мектептен чыкты',
      ],
      features: [
        'Мектепке келүү жана кетүү',
        'Жаңы баалар дароо',
        'Үй тапшырмалары',
        'Сабакка келбей калуу',
        'Төлөмдөрдүн абалы',
        'Экзамендер жана иш-чаралар',
      ],
    },
  },
  en: {
    ai: {
      badge: 'AI school assistant',
      title: 'Built-in AI assistant',
      description: 'The assistant answers learning questions and explains topics with Google Gemini.',
      roles: [
        { role: 'Function graphs', desc: 'Step-by-step help plotting a linear function.' },
        { role: 'Arithmetic', desc: 'Solve simple examples and explain division by zero.' },
        { role: 'Gemini', desc: 'Answers learning and general questions with Google Gemini.' },
        { role: 'Open-ended chat', desc: 'Questions are supported in Russian, Kyrgyz, and English.' },
      ],
    },
    prediction: {
      badge: 'Smart academic insights',
      title: 'Identify learning difficulties early',
      description: 'AI analyzes grades, attendance, and homework to alert teachers to potential risks early.',
      bullets: [
        'Automatic monitoring of every student',
        'Alerts for homeroom teachers',
        'Personalized support recommendations',
        'Monthly academic progress charts',
        'Comparison with the class and previous periods',
      ],
      indicators: ['Academic progress', 'Attendance', 'Homework completed', 'Engagement'],
      analyticsTitle: 'Class 9A analytics',
      forecast: 'Forecast based on the last 3 months',
      monitoringTitle: 'Student monitoring',
      riskSuffix: 'risk',
      predictions: [
        { risk: 'low', description: 'Consistent academic progress' },
        { risk: 'medium', description: 'Attendance has declined' },
        { risk: 'high', description: 'Needs teacher attention' },
      ],
    },
    portfolio: {
      badge: 'Digital student portfolio',
      title: 'Digital student portfolio',
      description: 'A personal record of every student’s achievements, skills, and academic progress.',
      classLabel: 'grade',
      skillsHeading: 'Skills and competencies',
      skills: ['Mathematics', 'Programming', 'English', 'Physics'],
      achievementsHeading: 'Achievements and awards',
      achievements: [
        { title: 'Math Olympiad', description: '1st place · City round' },
        { title: 'CodeKG Hackathon', description: '2nd place · Team of 4' },
        { title: 'IELTS Certificate', description: 'Band 6.5' },
        { title: 'Drawing Contest', description: '1st place · Regional round' },
      ],
      timelineHeading: 'My path to success',
      timeline: [
        'Enrolled at Bilimjolu',
        'First place at the olympiad',
        'CodeKG Hackathon participant',
        'Earned IELTS 6.5',
        'Graduation exams',
      ],
    },
    gamification: {
      badge: 'Gamified learning',
      title: 'Learning is a game',
      description: 'XP, levels, achievements, and rankings turn learning into an exciting adventure.',
      badgeHeading: 'Achievement badges',
      badges: [
        { name: 'Top student', description: 'Average grade 5.0' },
        { name: '100% tasks', description: 'All homework completed' },
        { name: '30-day streak', description: 'Attendance streak' },
        { name: 'Olympiad winner', description: '1st place at the olympiad' },
        { name: 'Team player', description: 'Participated in 5 projects' },
        { name: 'Pioneer', description: 'First in the rankings' },
      ],
      earned: 'Earned',
      levelTitle: 'Level 12 · Explorer',
      levelProgress: '4,850 / 5,000 XP to level 13',
      leaderboardTitle: 'Student leaderboard',
      gradeSuffix: 'grade',
      pointsLabel: 'points',
      dailyTitle: 'Daily quests',
      tasks: [
        'Complete homework',
        'Read the lesson material',
        'Answer 5 quiz questions',
      ],
    },
    notifications: {
      badge: 'Smart parent notifications',
      title: 'Always know what is happening with your child',
      description: 'Automatic Telegram, push, and email alerts help ensure no important event is missed.',
      phoneTitle: 'Parent notifications',
      events: [
        'Your child arrived at school',
        'New grade: Mathematics 5',
        'Homework was added',
        'February payment received',
        'Your child left school',
      ],
      features: [
        'School arrival and departure',
        'Instant grade updates',
        'Homework assignments',
        'Missed classes',
        'Payment status',
        'Exams and events',
      ],
    },
  },
}

const P = {
  navy: '#1A2744', navyMid: '#243358', brown: '#8B6F47',
  brownLt: '#C4A882', beige: '#FAF8F5', beigeM: '#F0EBE1',
  beigeD: '#E2D9CB', cream: '#FFF9F0', gray: '#6B6860',
  grayLt: '#A09D97', white: '#FFFFFF',
}

// ── AI School Assistant ───────────────────────────────────────────────────────
export function AIAssistantSection({ locale }: { locale: Locale }) {
  const t = COPY[locale].ai
  const roles = t.roles.map((role, index) => ({
    ...role,
    icon: [BookMarked, Users, Brain, BarChart3][index],
    grad: [`${P.navy},${P.navyMid}`, `${P.brown},${P.brownLt}`, '#2D5A2D,#1A3A1A', '#B8860B,#8B6914'][index],
  }))

  return (
    <section className="py-24 px-6 relative overflow-hidden" style={{ background: P.navy }}>
      {/* Background */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage:`radial-gradient(circle, ${P.brownLt} 1px, transparent 1px)`, backgroundSize:'32px 32px' }} />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-10"
        style={{ background:`radial-gradient(circle, ${P.brown}, transparent)` }} />

      <div className="max-w-7xl mx-auto relative">
        <ScrollReveal variant="up" className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border mb-5"
            style={{ background:'rgba(196,168,130,0.12)', borderColor:'rgba(196,168,130,0.25)', color: P.brownLt }}>
            <Brain className="w-3.5 h-3.5" />
            {t.badge}
          </div>
          <h2 className="text-4xl font-black mb-3 text-white">{t.title}</h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color:'rgba(255,255,255,0.6)' }}>
            {t.description}
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          {/* Role cards */}
          <ScrollReveal variant="left" stagger staggerMs={80} className="grid h-full auto-rows-fr sm:grid-cols-2 gap-4">
            {roles.map(({ role, icon: Icon, grad, desc }) => (
              <div key={role} className="reveal h-full min-h-[170px] rounded-2xl p-5 border transition-all hover:-translate-y-1"
                style={{ background:'rgba(255,255,255,0.05)', borderColor:'rgba(255,255,255,0.08)' }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 shadow-lg"
                  style={{ background:`linear-gradient(135deg,${grad})` }}>
                  <Icon className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                <div className="font-black text-sm text-white mb-1">{role}</div>
                <div className="text-xs leading-relaxed" style={{ color:'rgba(255,255,255,0.5)' }}>{desc}</div>
              </div>
            ))}
          </ScrollReveal>

          <ScrollReveal variant="right">
            <AIChat locale={locale} />
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ── Smart Academic Prediction ─────────────────────────────────────────────────
export function SmartPredictionSection({ locale }: { locale: Locale }) {
  const t = COPY[locale].prediction
  const indicators = [
    { value: 87, trend: '+3%', color: '#25B987' },
    { value: 94, trend: '+1%', color: P.navy },
    { value: 78, trend: '-2%', color: P.brown },
    { value: 91, trend: '+5%', color: '#B8860B' },
  ]

  const predictions = [
    { name: 'Айдар А.', grade: '9А', color: '#25B987' },
    { name: 'Нурия К.', grade: '7Б', color: P.brown },
    { name: 'Максат Т.', grade: '8А', color: '#C0392B' },
  ]

  return (
    <section className="py-24 px-6" style={{ background: P.white }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid min-w-0 lg:grid-cols-2 gap-12 items-center">
          <ScrollReveal variant="left" className="min-w-0">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border mb-5"
              style={{ background: P.cream, borderColor: P.beigeD, color: P.brown }}>
              <TrendingUp className="w-3.5 h-3.5" />
              {t.badge}
            </div>
            <h2 className="break-words text-4xl font-black mb-4" style={{ color: P.navy }}>
              {t.title}
            </h2>
            <p className="text-lg leading-relaxed mb-8" style={{ color: P.gray }}>
              {t.description}
            </p>
            <div className="space-y-3">
              {t.bullets.map(text => (
                <div key={text} className="flex items-center gap-3 text-sm font-medium" style={{ color: P.gray }}>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: `linear-gradient(135deg,${P.navy},${P.navyMid})` }}>
                    <span className="text-white text-[10px]">✓</span>
                  </div>
                  {text}
                </div>
              ))}
            </div>
          </ScrollReveal>

          {/* Dashboard card */}
          <ScrollReveal variant="right">
            <div className="min-w-0 rounded-2xl border overflow-hidden" style={{ borderColor: P.beigeD }}>
            {/* Header */}
            <div className="px-5 py-4 border-b" style={{ background: P.beigeM, borderColor: P.beigeD }}>
              <div className="font-black text-sm" style={{ color: P.navy }}>{t.analyticsTitle}</div>
              <div className="text-xs mt-0.5" style={{ color: P.grayLt }}>{t.forecast}</div>
            </div>
            {/* Indicators */}
            <div className="p-5 grid grid-cols-2 gap-3">
              {indicators.map(({ value, trend, color }, index) => (
                <div key={t.indicators[index]} className="rounded-xl p-4 border" style={{ background: P.beige, borderColor: P.beigeD }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold" style={{ color: P.gray }}>{t.indicators[index]}</span>
                    <span className="text-xs font-black" style={{ color: trend.startsWith('+') ? '#25B987' : '#C0392B' }}>{trend}</span>
                  </div>
                  <div className="text-2xl font-black mb-2" style={{ color }}>{value}%</div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: P.beigeD }}>
                    <div className="h-full rounded-full transition-all"
                      style={{ width:`${value}%`, background:`linear-gradient(to right,${color}99,${color})` }} />
                  </div>
                </div>
              ))}
            </div>
            {/* Risk list */}
            <div className="px-5 pb-5">
              <div className="text-xs font-bold mb-3" style={{ color: P.navy }}>{t.monitoringTitle}</div>
              <div className="space-y-2">
                {predictions.map(({ name, grade, color }, index) => (
                  <div key={name} className="flex items-center gap-3 px-3 py-2.5 rounded-xl border"
                    style={{ background: P.white, borderColor: P.beigeD }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-black flex-shrink-0"
                      style={{ background:`linear-gradient(135deg,${P.navy},${P.navyMid})` }}>
                      {name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-black truncate" style={{ color: P.navy }}>{name} · {grade}</div>
                      <div className="text-[10px]" style={{ color: P.grayLt }}>{t.predictions[index].description}</div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border flex-shrink-0"
                      style={{ background:`${color}15`, borderColor:`${color}30`, color }}>
                      {t.predictions[index].risk} {t.riskSuffix}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ── Digital Portfolio ─────────────────────────────────────────────────────────
export function PortfolioSection({ locale }: { locale: Locale }) {
  const t = COPY[locale].portfolio
  const achievements = t.achievements.map((achievement, index) => ({
    ...achievement,
    icon: ['🏆', '💻', '📜', '🎨'][index],
    color: [P.brown, P.navy, '#2D5A2D', '#B8860B'][index],
  }))
  const skills = t.skills.map((name, index) => ({
    name,
    level: [92, 85, 78, 70][index],
  }))

  return (
    <section className="py-24 px-6" style={{ background: P.beigeM }}>
      <div className="max-w-7xl mx-auto">
        <ScrollReveal variant="up" className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border mb-5"
            style={{ background: P.cream, borderColor: P.beigeD, color: P.brown }}>
            <BookMarked className="w-3.5 h-3.5" />
            {t.badge}
          </div>
          <h2 className="text-4xl font-black mb-3" style={{ color: P.navy }}>{t.title}</h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: P.gray }}>
            {t.description}
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile card */}
          <ScrollReveal variant="scale" delay={0}>
            <div className="rounded-2xl border overflow-hidden" style={{ background: P.white, borderColor: P.beigeD }}>
            <div className="p-6 text-center border-b" style={{ borderColor: P.beigeD, background: P.beige }}>
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-black mx-auto mb-4 shadow-xl"
                style={{ background:`linear-gradient(135deg,${P.navy},${P.navyMid})` }}>АК</div>
              <div className="font-black text-base" style={{ color: P.navy }}>Айдар Касымов</div>
              <div className="text-sm mt-1" style={{ color: P.brown }}>9А {t.classLabel} · BJ-0042</div>
              <div className="flex items-center justify-center gap-1 mt-2">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" strokeWidth={0} />)}
              </div>
            </div>
            <div className="p-5 space-y-3">
              <div className="font-black text-xs mb-3" style={{ color: P.navy }}>{t.skillsHeading}</div>
              {skills.map(({ name, level }) => (
                <div key={name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium" style={{ color: P.gray }}>{name}</span>
                    <span className="font-black" style={{ color: P.navy }}>{level}%</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: P.beigeD }}>
                    <div className="h-full rounded-full"
                      style={{ width:`${level}%`, background:`linear-gradient(to right,${P.navy},${P.brown})` }} />
                  </div>
                </div>
              ))}
            </div>
            </div>
          </ScrollReveal>

          {/* Achievements */}
          <ScrollReveal variant="up" delay={80} className="flex flex-col gap-4">
            <div className="font-black text-sm mb-1 px-1" style={{ color: P.navy }}>{t.achievementsHeading}</div>
            {achievements.map(({ icon, title, description, color }) => (
              <div key={title} className="flex items-center gap-4 p-4 rounded-2xl border"
                style={{ background: P.white, borderColor: P.beigeD }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 shadow"
                  style={{ background: P.beigeM }}>{icon}</div>
                <div>
                  <div className="font-black text-sm" style={{ color: P.navy }}>{title}</div>
                  <div className="text-xs mt-0.5 font-medium" style={{ color }}>{description}</div>
                </div>
              </div>
            ))}
          </ScrollReveal>

          {/* Progress path */}
          <ScrollReveal variant="right" delay={160}>
            <div className="rounded-2xl border p-5" style={{ background: P.white, borderColor: P.beigeD }}>
            <div className="font-black text-sm mb-5" style={{ color: P.navy }}>{t.timelineHeading}</div>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5" style={{ background: P.beigeD }} />
              {t.timeline.map((title, i) => {
                const year = String(2022 + i)
                const done = i < 4
                return (
                <div key={i} className="relative flex items-start gap-4 pb-5 last:pb-0">
                  <div className="w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 relative z-10"
                    style={{ background: done ? P.navy : P.white, borderColor: done ? P.navy : P.beigeD }}>
                    {done
                      ? <span className="text-white text-[10px]">✓</span>
                      : <div className="w-2 h-2 rounded-full" style={{ background: P.beigeD }} />}
                  </div>
                  <div className="pt-1">
                    <div className="text-[10px] font-bold mb-0.5" style={{ color: P.brownLt }}>{year}</div>
                    <div className="text-xs font-bold" style={{ color: done ? P.navy : P.grayLt }}>{title}</div>
                  </div>
                </div>
                )
              })}
            </div>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ── Gamification ──────────────────────────────────────────────────────────────
export function GamificationSection({ locale }: { locale: Locale }) {
  const t = COPY[locale].gamification
  const badges = t.badges.map((badge, index) => ({
    ...badge,
    icon: ['⭐', '🎯', '🔥', '🏆', '🤝', '🚀'][index],
    earned: index < 4,
  }))

  const leaderboard = [
    { name: 'Айдар К.',  grade: '9А', xp: 4850, pos: 1 },
    { name: 'Нурия М.',  grade: '8Б', xp: 4320, pos: 2 },
    { name: 'Максат Т.', grade: '9А', xp: 3990, pos: 3 },
    { name: 'Аида С.',   grade: '7А', xp: 3740, pos: 4 },
    { name: 'Эрлан Б.',  grade: '8А', xp: 3610, pos: 5 },
  ]

  return (
    <section className="py-24 px-6" style={{ background: P.beige }}>
      <div className="max-w-7xl mx-auto">
        <ScrollReveal variant="up" className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border mb-5"
            style={{ background: P.cream, borderColor: P.beigeD, color: P.brown }}>
            <Trophy className="w-3.5 h-3.5" />
            {t.badge}
          </div>
          <h2 className="text-4xl font-black mb-3" style={{ color: P.navy }}>{t.title}</h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: P.gray }}>
            {t.description}
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Badges */}
          <ScrollReveal variant="left">
            <div className="font-black text-sm mb-5" style={{ color: P.navy }}>{t.badgeHeading}</div>
            <div className="grid grid-cols-3 gap-3">
              {badges.map(({ icon, name, description, earned }) => (
                <div key={name} className="rounded-2xl p-4 border text-center transition-all hover:-translate-y-1"
                  style={{ background: earned ? P.white : P.beigeM, borderColor: P.beigeD, opacity: earned ? 1 : 0.5 }}>
                  <div className="text-3xl mb-2">{icon}</div>
                  <div className="text-xs font-black leading-tight" style={{ color: P.navy }}>{name}</div>
                  <div className="text-[10px] mt-1" style={{ color: P.grayLt }}>{description}</div>
                  {earned && (
                    <div className="mt-2 text-[9px] font-bold px-2 py-0.5 rounded-full inline-block"
                      style={{ background:`${P.navy}15`, color: P.navy }}>{t.earned}</div>
                  )}
                </div>
              ))}
            </div>

            {/* XP progress */}
            <div className="mt-6 rounded-2xl border p-5" style={{ background: P.white, borderColor: P.beigeD }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-black text-sm" style={{ color: P.navy }}>{t.levelTitle}</div>
                  <div className="text-xs mt-0.5" style={{ color: P.grayLt }}>{t.levelProgress}</div>
                </div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg"
                  style={{ background:`linear-gradient(135deg,${P.navy},${P.brown})` }}>12</div>
              </div>
              <div className="h-3 rounded-full overflow-hidden" style={{ background: P.beigeD }}>
                <div className="h-full rounded-full" style={{ width:'97%', background:`linear-gradient(to right,${P.navy},${P.brown})` }} />
              </div>
              <div className="flex justify-between text-[10px] mt-1" style={{ color: P.grayLt }}>
                <span>4 850 XP</span>
                <span>5 000 XP</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Leaderboard */}
          <ScrollReveal variant="right">
          <div>
            <div className="font-black text-sm mb-5" style={{ color: P.navy }}>{t.leaderboardTitle}</div>
            <div className="rounded-2xl border overflow-hidden" style={{ background: P.white, borderColor: P.beigeD }}>
              {leaderboard.map(({ name, grade, xp, pos }) => {
                const podium = [
                  `linear-gradient(135deg,#B8860B,#D4A017)`,
                  `linear-gradient(135deg,#9CA3AF,#6B7280)`,
                  `linear-gradient(135deg,#8B6F47,#C4A882)`,
                ]
                const bg = pos <= 3 ? podium[pos-1] : `linear-gradient(135deg,${P.navy},${P.navyMid})`
                return (
                  <div key={name} className="flex items-center gap-4 px-5 py-3.5 border-b last:border-0"
                    style={{ borderColor: P.beige }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0"
                      style={{ background: bg }}>{pos}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-sm truncate" style={{ color: P.navy }}>{name}</div>
                      <div className="text-xs" style={{ color: P.grayLt }}>{grade} {t.gradeSuffix}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-black text-sm" style={{ color: P.navy }}>{xp.toLocaleString()} XP</div>
                      <div className="text-[10px]" style={{ color: P.grayLt }}>{t.pointsLabel}</div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Daily quest */}
            <div className="mt-4 rounded-2xl border p-5" style={{ background: P.white, borderColor: P.beigeD }}>
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4" style={{ color: P.brown }} />
                <span className="font-black text-sm" style={{ color: P.navy }}>{t.dailyTitle}</span>
              </div>
              {t.tasks.map((task, index) => {
                const xp = [50, 30, 100][index]
                const done = index < 2
                return (
                <div key={task} className="flex items-center gap-3 py-2">
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ background: done ? P.navy : 'transparent', borderColor: done ? P.navy : P.beigeD }}>
                    {done && <span className="text-white text-[8px]">✓</span>}
                  </div>
                  <span className="flex-1 text-xs font-medium" style={{ color: done ? P.grayLt : P.gray, textDecoration: done ? 'line-through' : 'none' }}>
                    {task}
                  </span>
                  <span className="text-xs font-black" style={{ color: P.brown }}>+{xp} XP</span>
                </div>
                )
              })}
            </div>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ── Smart Parent Notifications ────────────────────────────────────────────────
export function SmartNotificationsSection({ locale }: { locale: Locale }) {
  const t = COPY[locale].notifications
  const notifications = t.events.map((title, index) => ({
    title,
    icon: ['📍', '⭐', '📚', '💳', '📍'][index],
    time: ['08:02', '10:35', '11:00', '14:15', '16:30'][index],
    color: ['#25B987', P.brown, P.navy, '#B8860B', '#25B987'][index],
  }))

  return (
    <section className="py-24 px-6" style={{ background: P.white }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Phone mockup */}
          <ScrollReveal variant="scale" className="flex justify-center">
            <div className="w-72 rounded-[2.5rem] border-8 shadow-2xl overflow-hidden"
              style={{ borderColor: P.navy, background: P.navy, boxShadow:`0 32px 80px rgba(26,39,68,0.3)` }}>
              {/* Status bar */}
              <div className="flex items-center justify-between px-5 py-2.5 text-[10px] text-white/60">
                <span>09:41</span>
                <div className="flex gap-1">
                  <div className="w-4 h-2 rounded-sm border border-white/40 flex items-center justify-end pr-0.5">
                    <div className="w-2.5 h-1 rounded-sm bg-white/60" />
                  </div>
                </div>
              </div>
              {/* App header */}
              <div className="px-4 py-3 flex items-center gap-3" style={{ background: P.navyMid }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background:`linear-gradient(135deg,${P.brown},${P.brownLt})` }}>
                  <Bell className="w-4 h-4 text-white" strokeWidth={2} />
                </div>
                <div>
                  <div className="text-xs font-black text-white">Bilimjolu</div>
                  <div className="text-[9px] text-white/50">{t.phoneTitle}</div>
                </div>
              </div>
              {/* Notifications */}
              <div className="p-3 space-y-2" style={{ background: P.beige }}>
                {notifications.map(({ icon, title, time, color }) => (
                  <div key={title} className="flex items-start gap-2.5 p-3 rounded-xl"
                    style={{ background: P.white }}>
                    <span className="text-lg flex-shrink-0">{icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-black leading-tight truncate" style={{ color: P.navy }}>{title}</div>
                      <div className="text-[9px] mt-0.5" style={{ color: P.grayLt }}>{time}</div>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1" style={{ background: color }} />
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Text */}
          <ScrollReveal variant="right">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border mb-5"
              style={{ background: P.cream, borderColor: P.beigeD, color: P.brown }}>
              <Bell className="w-3.5 h-3.5" />
              {t.badge}
            </div>
            <h2 className="text-4xl font-black mb-4" style={{ color: P.navy }}>
              {t.title}
            </h2>
            <p className="text-lg leading-relaxed mb-8" style={{ color: P.gray }}>
              {t.description}
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {t.features.map((text, index) => {
                const icon = ['📍', '⭐', '📚', '❌', '💳', '📅'][index]
                return (
                <div key={text} className="flex items-center gap-3 p-3 rounded-xl border"
                  style={{ background: P.beige, borderColor: P.beigeD }}>
                  <span className="text-lg">{icon}</span>
                  <span className="text-sm font-medium" style={{ color: P.gray }}>{text}</span>
                </div>
                )
              })}
            </div>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
