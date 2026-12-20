'use client'

import React, { Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform,
} from 'framer-motion'
import {
  AlertCircle, ArrowRight, BookOpen, Bot, CalendarDays, CheckCircle2, ClipboardCheck, Eye, EyeOff,
  GraduationCap, Languages, Loader2, Lock, Mail, MapPin, MessageCircle, Phone, ShieldCheck,
  Sparkles, Star, Trophy, User, Users,
} from 'lucide-react'
import { SubjectIllustration } from '@/app/components/subjects/SubjectIllustration'
import { SUBJECTS } from '@/lib/subject-config'

type Lang = 'ru' | 'kg' | 'en'
type RoleId = 'student' | 'teacher' | 'guest'

const SCHOOL = {
  phone: '+996 700 677 655',
  phoneHref: 'tel:+996700677655',
  whatsapp: 'https://wa.me/996700677655',
  instagram: 'https://www.instagram.com/bilim__jolu/',
  map: 'https://go.2gis.com/Ehl1m',
}

const T = {
  ru: {
    nav: { features: 'Возможности', subjects: 'Предметы', how: 'Как начать', contacts: 'Контакты' },
    login: 'Войти', start: 'Начать', cabinet: 'Мой кабинет', signedIn: 'Вы уже вошли в аккаунт.',
    badge: 'Частная школа · Бишкек · 1–11 классы',
    h1a: 'Большие знания.', h1b: 'Уверенный старт.',
    lead: 'Bilimjolu — школа с собственной цифровой платформой: электронный дневник, задания, расписание, тесты по предметам и ИИ-помощник. На русском, кыргызском и английском.',
    ctaMain: 'Выбрать роль и начать', ctaSecond: 'Посмотреть возможности',
    trust: ['Вход через Google', 'Повторно регистрироваться не нужно', 'Данные под защитой'],
    mock: { cabinet: 'Кабинет ученика', hello: 'Привет, Айбек!', xp: 'Уровень 7 · 1 240 XP', today: 'Сегодня', lessons: [['08:30', 'Математика'], ['09:20', 'Физика'], ['10:10', 'Английский']], grades: 'Оценки за неделю', newGrade: 'Новая оценка', newGradeSub: 'Математика · контрольная', ai: 'Объясни теорему Пифагора', aiName: 'Bilim AI', quiz: 'Тест пройден', quizSub: '+90 XP' },
    stats: [['1–11', 'классы'], ['3', 'языка интерфейса'], ['24/7', 'ИИ-помощник'], ['1', 'платформа для всех']],
    subjectsTitle: 'Предметы, которые увлекают',
    subjectsLead: 'У каждого предмета — своя страница с описанием, интересными фактами и тестом. За правильные ответы ученики получают XP.',
    featuresEyebrow: 'Платформа', featuresTitle: 'Всё для учёбы — в одном месте',
    featuresLead: 'Ученики, учителя и родители видят одно и то же актуальное расписание, оценки и задания.',
    f: {
      diary: ['Электронный дневник', 'Оценки по каждому предмету, средний балл и динамика по четвертям — в реальном времени.'],
      ai: ['Bilim AI', 'Объяснит тему, проверит решение и ответит на том языке, на котором вы спросили.'],
      quiz: ['Тесты и XP', 'Проверка знаний по предметам и система уровней, которая мотивирует учиться.'],
      teacher: ['Кабинет учителя', 'Журнал, выставление оценок, задания с проверкой, расписание и регламент.'],
      schedule: ['Расписание', 'Уроки на неделю всегда под рукой — у ученика и у учителя.'],
      langs: ['Три языка', 'Интерфейс полностью на русском, кыргызском и английском.'],
    },
    aiQ: 'Сколько будет 15 × 4?', aiA: '15 × 4 = 60. Можно посчитать так: 10 × 4 = 40 и 5 × 4 = 20, вместе 60.',
    howTitle: 'Как начать', howLead: 'Три шага — и кабинет открывается каждый раз автоматически.',
    steps: [['Выберите роль', 'Ученик, учитель или гость — у каждого свой кабинет.'], ['Подайте заявку', 'Заполните короткую форму и войдите через Google.'], ['Пользуйтесь', 'После одобрения кабинет открывается сам, без повторной регистрации.']],
    rolesEyebrow: 'Регистрация', rolesTitle: 'Кто вы?', rolesLead: 'Выберите роль — займёт меньше минуты.',
    roles: {
      student: ['Ученик', 'Расписание, оценки, задания, предметы с тестами и ИИ-помощник.'],
      teacher: ['Учитель', 'Журнал, оценки, задания с проверкой, расписание и регламент школы.'],
      guest: ['Гость', 'Знакомство со школой: предметы, новости и карта — без личных данных.'],
    },
    studentNote: 'Заполните заявку: имя, фамилия, Gmail и класс. Кабинет откроется после одобрения администрацией.',
    teacherNote: 'Заполните заявку: имя, фамилия, Gmail, предмет и классы. Доступ откроется после одобрения.',
    goStudent: 'Перейти к заявке ученика', goTeacher: 'Перейти к заявке учителя',
    google: 'Войти через Google', emailTab: 'Email и пароль', going: 'Переход…',
    name: 'Имя (необязательно)', namePh: 'Ваше имя', email: 'Email', password: 'Пароль', passwordPh: 'Минимум 6 символов',
    confirm: 'Повторите пароль', register: 'Зарегистрироваться', registering: 'Регистрация…',
    show: 'Показать пароль', hide: 'Скрыть пароль',
    already: 'Уже зарегистрированы?',
    err: { fill: 'Заполните все обязательные поля', short: 'Пароль должен содержать минимум 6 символов', match: 'Пароли не совпадают', email: 'Введите корректный email', start: 'Не удалось начать вход. Попробуйте ещё раз.', net: 'Ошибка соединения с сервером', generic: 'Ошибка при регистрации', okLogin: 'Регистрация прошла успешно! Перейдите на страницу входа.' },
    contactsTitle: 'Приходите знакомиться', contactsLead: 'Будем рады видеть вас и ответить на все вопросы о поступлении.',
    address: 'ул. Ауэзова, 23, Бишкек', route: 'Открыть в 2GIS', rights: 'Все права защищены.',
  },
  kg: {
    nav: { features: 'Мүмкүнчүлүктөр', subjects: 'Предметтер', how: 'Кантип баштоо', contacts: 'Байланыш' },
    login: 'Кирүү', start: 'Баштоо', cabinet: 'Менин кабинетим', signedIn: 'Сиз аккаунтка кирдиңиз.',
    badge: 'Жеке мектеп · Бишкек · 1–11-класстар',
    h1a: 'Терең билим.', h1b: 'Ишенимдүү старт.',
    lead: 'Bilimjolu — өзүнүн санариптик платформасы бар мектеп: электрондук күндөлүк, тапшырмалар, сабак жадыбалы, предметтер боюнча тесттер жана ИИ-жардамчы. Орус, кыргыз жана англис тилдеринде.',
    ctaMain: 'Ролду тандап баштоо', ctaSecond: 'Мүмкүнчүлүктөрдү көрүү',
    trust: ['Google аркылуу кирүү', 'Кайра катталуунун кереги жок', 'Маалыматтар корголгон'],
    mock: { cabinet: 'Окуучунун кабинети', hello: 'Салам, Айбек!', xp: '7-деңгээл · 1 240 XP', today: 'Бүгүн', lessons: [['08:30', 'Математика'], ['09:20', 'Физика'], ['10:10', 'Англис тили']], grades: 'Жумалык баалар', newGrade: 'Жаңы баа', newGradeSub: 'Математика · текшерүү иши', ai: 'Пифагор теоремасын түшүндүр', aiName: 'Bilim AI', quiz: 'Тест өттү', quizSub: '+90 XP' },
    stats: [['1–11', 'класстар'], ['3', 'интерфейс тили'], ['24/7', 'ИИ-жардамчы'], ['1', 'баары үчүн бир платформа']],
    subjectsTitle: 'Кызыктуу предметтер',
    subjectsLead: 'Ар бир предметтин өз барагы бар: сүрөттөмө, кызыктуу фактылар жана тест. Туура жооптор үчүн окуучулар XP алышат.',
    featuresEyebrow: 'Платформа', featuresTitle: 'Окуу үчүн баары — бир жерде',
    featuresLead: 'Окуучулар, мугалимдер жана ата-энелер бирдей актуалдуу жадыбалды, бааларды жана тапшырмаларды көрүшөт.',
    f: {
      diary: ['Электрондук күндөлүк', 'Ар бир предмет боюнча баалар, орточо балл жана чейректер боюнча динамика — реалдуу убакытта.'],
      ai: ['Bilim AI', 'Теманы түшүндүрөт, чечимди текшерет жана сиз сураган тилде жооп берет.'],
      quiz: ['Тесттер жана XP', 'Предметтер боюнча билимди текшерүү жана окууга шыктандырган деңгээлдер.'],
      teacher: ['Мугалимдин кабинети', 'Журнал, баа коюу, текшерилүүчү тапшырмалар, жадыбал жана регламент.'],
      schedule: ['Сабак жадыбалы', 'Жумалык сабактар дайыма колуңузда — окуучуда да, мугалимде да.'],
      langs: ['Үч тил', 'Интерфейс толугу менен орус, кыргыз жана англис тилдеринде.'],
    },
    aiQ: '15 × 4 канча болот?', aiA: '15 × 4 = 60. Мындай эсептесе болот: 10 × 4 = 40 жана 5 × 4 = 20, баары 60.',
    howTitle: 'Кантип баштоо керек', howLead: 'Үч кадам — жана кабинет ар дайым автоматтык түрдө ачылат.',
    steps: [['Ролду тандаңыз', 'Окуучу, мугалим же конок — ар биринин өз кабинети бар.'], ['Арыз бериңиз', 'Кыска форманы толтуруп, Google аркылуу кириңиз.'], ['Колдонуңуз', 'Жактырылгандан кийин кабинет өзү ачылат, кайра катталуу керек эмес.']],
    rolesEyebrow: 'Катталуу', rolesTitle: 'Сиз кимсиз?', rolesLead: 'Ролду тандаңыз — бир мүнөткө жетпейт.',
    roles: {
      student: ['Окуучу', 'Жадыбал, баалар, тапшырмалар, тесттүү предметтер жана ИИ-жардамчы.'],
      teacher: ['Мугалим', 'Журнал, баалар, текшерилүүчү тапшырмалар, жадыбал жана мектеп регламенти.'],
      guest: ['Конок', 'Мектеп менен таанышуу: предметтер, жаңылыктар жана карта — жеке маалыматсыз.'],
    },
    studentNote: 'Арызды толтуруңуз: аты, фамилиясы, Gmail жана классы. Администрация жактыргандан кийин кабинет ачылат.',
    teacherNote: 'Арызды толтуруңуз: аты, фамилиясы, Gmail, предмет жана класстар. Жактырылгандан кийин кирүү ачылат.',
    goStudent: 'Окуучунун арызына өтүү', goTeacher: 'Мугалимдин арызына өтүү',
    google: 'Google аркылуу кирүү', emailTab: 'Email жана сырсөз', going: 'Өтүүдө…',
    name: 'Аты (милдеттүү эмес)', namePh: 'Атыңыз', email: 'Email', password: 'Сырсөз', passwordPh: 'Кеминде 6 белги',
    confirm: 'Сырсөздү кайталаңыз', register: 'Катталуу', registering: 'Катталууда…',
    show: 'Сырсөздү көрсөтүү', hide: 'Сырсөздү жашыруу',
    already: 'Катталгансызбы?',
    err: { fill: 'Бардык милдеттүү талааларды толтуруңуз', short: 'Сырсөз кеминде 6 белгиден турушу керек', match: 'Сырсөздөр дал келбейт', email: 'Туура email жазыңыз', start: 'Кирүүнү баштоо мүмкүн болгон жок. Кайра аракет кылыңыз.', net: 'Сервер менен байланыш катасы', generic: 'Катталуудагы ката', okLogin: 'Катталуу ийгиликтүү өттү! Кирүү барагына өтүңүз.' },
    contactsTitle: 'Таанышууга келиңиз', contactsLead: 'Сиздерди көргөнгө кубанычтабыз жана кабыл алуу боюнча бардык суроолорго жооп беребиз.',
    address: 'Ауэзов көч., 23, Бишкек', route: '2GISте ачуу', rights: 'Бардык укуктар корголгон.',
  },
  en: {
    nav: { features: 'Features', subjects: 'Subjects', how: 'How it works', contacts: 'Contacts' },
    login: 'Sign in', start: 'Get started', cabinet: 'My cabinet', signedIn: 'You are already signed in.',
    badge: 'Private school · Bishkek · Grades 1–11',
    h1a: 'Deep knowledge.', h1b: 'A confident start.',
    lead: 'Bilimjolu is a school with its own digital platform: an online gradebook, assignments, timetable, subject quizzes and an AI assistant — in Russian, Kyrgyz and English.',
    ctaMain: 'Choose a role and start', ctaSecond: 'Explore the features',
    trust: ['Sign in with Google', 'No need to register again', 'Your data is protected'],
    mock: { cabinet: 'Student cabinet', hello: 'Hi, Aibek!', xp: 'Level 7 · 1,240 XP', today: 'Today', lessons: [['08:30', 'Mathematics'], ['09:20', 'Physics'], ['10:10', 'English']], grades: 'Grades this week', newGrade: 'New grade', newGradeSub: 'Mathematics · test', ai: 'Explain the Pythagorean theorem', aiName: 'Bilim AI', quiz: 'Quiz completed', quizSub: '+90 XP' },
    stats: [['1–11', 'grades'], ['3', 'interface languages'], ['24/7', 'AI assistant'], ['1', 'platform for everyone']],
    subjectsTitle: 'Subjects that inspire',
    subjectsLead: 'Every subject has its own page with a description, fun facts and a quiz. Students earn XP for correct answers.',
    featuresEyebrow: 'Platform', featuresTitle: 'Everything for learning, in one place',
    featuresLead: 'Students, teachers and parents all see the same up-to-date timetable, grades and assignments.',
    f: {
      diary: ['Online gradebook', 'Grades for every subject, averages and progress by term — in real time.'],
      ai: ['Bilim AI', 'Explains topics, checks solutions and answers in the language you asked in.'],
      quiz: ['Quizzes & XP', 'Subject quizzes and a level system that keeps students motivated.'],
      teacher: ['Teacher cabinet', 'Gradebook, grading, assignments with review, timetable and school rules.'],
      schedule: ['Timetable', 'The week’s lessons always at hand — for students and teachers.'],
      langs: ['Three languages', 'The whole interface in Russian, Kyrgyz and English.'],
    },
    aiQ: 'What is 15 × 4?', aiA: '15 × 4 = 60. One way: 10 × 4 = 40 and 5 × 4 = 20, together 60.',
    howTitle: 'How it works', howLead: 'Three steps — and your cabinet opens automatically every time.',
    steps: [['Choose a role', 'Student, teacher or guest — each has its own cabinet.'], ['Apply', 'Fill in a short form and sign in with Google.'], ['Start using it', 'Once approved, your cabinet opens by itself — no repeat registration.']],
    rolesEyebrow: 'Registration', rolesTitle: 'Who are you?', rolesLead: 'Choose a role — it takes less than a minute.',
    roles: {
      student: ['Student', 'Timetable, grades, assignments, subjects with quizzes and an AI assistant.'],
      teacher: ['Teacher', 'Gradebook, grading, assignments with review, timetable and school rules.'],
      guest: ['Guest', 'Get to know the school: subjects, news and map — no personal data.'],
    },
    studentNote: 'Fill in the application: first name, last name, Gmail and grade. Your cabinet opens after the administration approves it.',
    teacherNote: 'Fill in the application: first name, last name, Gmail, subject and classes. Access opens after approval.',
    goStudent: 'Go to the student application', goTeacher: 'Go to the teacher application',
    google: 'Sign in with Google', emailTab: 'Email and password', going: 'Redirecting…',
    name: 'Name (optional)', namePh: 'Your name', email: 'Email', password: 'Password', passwordPh: 'At least 6 characters',
    confirm: 'Repeat password', register: 'Create account', registering: 'Creating account…',
    show: 'Show password', hide: 'Hide password',
    already: 'Already registered?',
    err: { fill: 'Please fill in all required fields', short: 'The password must be at least 6 characters', match: 'Passwords do not match', email: 'Enter a valid email address', start: 'Could not start sign-in. Please try again.', net: 'Could not reach the server', generic: 'Registration failed', okLogin: 'Registration successful! Please go to the sign-in page.' },
    contactsTitle: 'Come and meet us', contactsLead: 'We will be happy to see you and answer every question about admission.',
    address: '23 Auezov St, Bishkek', route: 'Open in 2GIS', rights: 'All rights reserved.',
  },
}

type Copy = (typeof T)[Lang]

function readLangCookie(): Lang {
  return (document.cookie.match(/(?:^|; )lang=(ru|kg|en)/)?.[1] as Lang | undefined) ?? 'ru'
}
const noopSubscribe = () => () => {}
function saveLangCookie(next: Lang) {
  document.cookie = `lang=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`
}

const ease = [0.22, 1, 0.36, 1] as const
const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease },
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}


function InstagramIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}
function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4B78E] to-[#8B6F47] shadow-lg shadow-[#8B6F47]/30">
        <GraduationCap className="h-5 w-5 text-[#1A2744]" strokeWidth={2.4} />
      </span>
      <span className="text-lg font-black max-[430px]:group-data-[compact=true]:hidden max-[359px]:group-data-[compact=false]:hidden tracking-tight">Bilimjolu</span>
    </span>
  )
}

/** Card whose border glows where the cursor is. */
function GlowCard({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      onMouseMove={e => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
      className={`lp-card-glow lp-glass rounded-3xl ${className}`}
    >
      {children}
    </div>
  )
}

/* ── Hero mock-up: a floating student cabinet ─────────────────────────────── */
function HeroMock({ t }: { t: Copy }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const rotateY = useTransform(sx, [-0.5, 0.5], [-9, 9])
  const rotateX = useTransform(sy, [-0.5, 0.5], [7, -7])
  const nearX = useTransform(sx, [-0.5, 0.5], [-22, 22])
  const nearY = useTransform(sy, [-0.5, 0.5], [-16, 16])
  const farX = useTransform(sx, [-0.5, 0.5], [12, -12])

  return (
    <div
      className="relative mx-auto h-[480px] w-full max-w-[520px] [perspective:1400px] sm:h-[500px]"
      onMouseMove={e => {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => { mx.set(0); my.set(0) }}
      aria-hidden="true"
    >
      {/* main panel */}
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 18 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.1, ease, delay: 0.3 }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="absolute inset-x-4 top-10 rounded-[28px] border border-white/15 bg-gradient-to-br from-[#1f2d52]/95 to-[#121a31]/95 p-5 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.7)] sm:inset-x-8"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span className="text-[11px] font-semibold text-white/45">{t.mock.cabinet}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D4B78E] to-[#8B6F47] text-sm font-black text-[#1A2744]">А</div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{t.mock.hello}</p>
            <p className="text-[11px] text-[#D4B78E]">{t.mock.xp}</p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div initial={{ width: '8%' }} animate={{ width: '72%' }} transition={{ duration: 2.2, ease, delay: 1 }} className="h-full rounded-full bg-gradient-to-r from-[#D4B78E] to-[#f6d9a8]" />
            </div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-3">
          <div className="col-span-3 rounded-2xl bg-white/[0.05] p-3.5">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">{t.mock.today}</p>
            <div className="space-y-2">
              {t.mock.lessons.map(([time, name], i) => (
                <div key={time} className="flex items-center gap-2.5 text-xs">
                  <span className="w-10 font-mono text-white/45">{time}</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${i === 0 ? 'bg-emerald-400' : 'bg-white/25'}`} />
                  <span className="truncate font-semibold text-white/85">{name}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-2 rounded-2xl bg-white/[0.05] p-3.5">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">{t.mock.grades}</p>
            <div className="flex h-[62px] items-end gap-1.5">
              {[70, 100, 82, 100, 92].map((h, i) => (
                <span key={i} className="lp-bar flex-1 rounded-md bg-gradient-to-t from-[#8B6F47] to-[#D4B78E]" style={{ height: `${h}%`, animationDelay: `${i * 0.25}s` }} />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          {['5', '5', '4', '5', '5'].map((g, i) => (
            <span key={i} className={`flex h-8 flex-1 items-center justify-center rounded-xl text-sm font-black ${g === '5' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-sky-400/15 text-sky-300'}`}>{g}</span>
          ))}
        </div>
      </motion.div>

      {/* floating: new grade */}
      <motion.div style={{ x: nearX, y: nearY }} className="absolute -left-2 top-0 sm:-left-6"><motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease, delay: 1.2 }}>
        <div className="lp-float lp-glass flex items-center gap-3 rounded-2xl px-4 py-3 shadow-2xl">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-base font-black text-emerald-300">
            <span className="lp-ping absolute inset-0 rounded-xl bg-emerald-400/30" />5
          </span>
          <div><p className="text-xs font-bold">{t.mock.newGrade}</p><p className="text-[11px] text-white/55">{t.mock.newGradeSub}</p></div>
        </div>
      </motion.div></motion.div>

      {/* floating: AI chat */}
      <motion.div style={{ x: nearX, y: nearY }} className="absolute -right-1 bottom-0 w-[250px] sm:-right-6 sm:bottom-2"><motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 1.5 }}>
        <div className="lp-float-slow lp-glass rounded-2xl p-3.5 shadow-2xl">
          <div className="mb-2 flex justify-end"><span className="rounded-2xl rounded-br-md bg-[#D4B78E] px-3 py-2 text-[11px] font-semibold text-[#1A2744]">{t.mock.ai}</span></div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-sky-500"><Sparkles className="h-3.5 w-3.5" /></span>
            <span className="text-[11px] font-bold text-white/70">{t.mock.aiName}</span>
            <span className="ml-1 flex gap-1">{[0, 1, 2].map(i => <span key={i} className="lp-dot h-1.5 w-1.5 rounded-full bg-white/70" style={{ animationDelay: `${i * 0.18}s` }} />)}</span>
          </div>
        </div>
      </motion.div></motion.div>

      {/* floating: subject illustration */}
      <motion.div style={{ x: farX }} className="absolute -right-3 -top-4 sm:-right-8"><motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease, delay: 1.8 }}>
        <div className="lp-float-slow h-20 w-20 rounded-3xl p-2 shadow-2xl sm:h-28 sm:w-28 sm:rounded-[28px] sm:p-3" style={{ background: SUBJECTS[2].cardGradient }}>
          <SubjectIllustration code="mathematics" />
        </div>
      </motion.div></motion.div>

      {/* floating: quiz */}
      <motion.div style={{ x: farX }} className="absolute -left-3 bottom-16 hidden sm:-left-10 sm:block"><motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 2.1 }}>
        <div className="lp-float lp-glass flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-2xl" style={{ animationDelay: '1.5s' }}>
          <Trophy className="h-5 w-5 text-[#f6d9a8]" />
          <div><p className="text-[11px] font-bold">{t.mock.quiz}</p><p className="text-[11px] font-black text-[#D4B78E]">{t.mock.quizSub}</p></div>
        </div>
      </motion.div></motion.div>
    </div>
  )
}

/* ── Feature visuals ──────────────────────────────────────────────────────── */
function DiaryVisual({ lang }: { lang: Lang }) {
  const rows: [string, number[]][] = [[SUBJECTS[2].names[lang], [5, 5, 4, 5]], [SUBJECTS[0].names[lang], [4, 5, 5, 5]], [SUBJECTS[7].names[lang], [5, 5, 5, 4]]]
  return (
    <div className="mt-6 space-y-2.5">
      {rows.map(([name, grades], r) => (
        <motion.div key={name} {...reveal} transition={{ ...reveal.transition, delay: 0.1 * r }} className="flex items-center gap-3 rounded-2xl bg-white/[0.05] px-4 py-3">
          <span className="w-28 truncate text-sm font-semibold text-white/80">{name}</span>
          <div className="flex flex-1 gap-1.5">
            {grades.map((g, i) => <span key={i} className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black ${g === 5 ? 'bg-emerald-400/15 text-emerald-300' : 'bg-sky-400/15 text-sky-300'}`}>{g}</span>)}
          </div>
          <span className="text-sm font-black text-[#D4B78E]">{(grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2)}</span>
        </motion.div>
      ))}
    </div>
  )
}

function AiVisual({ t }: { t: Copy }) {
  return (
    <div className="mt-6 space-y-2.5 text-[13px]">
      <motion.div {...reveal} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#D4B78E] px-3.5 py-2 font-semibold text-[#1A2744]">{t.aiQ}</motion.div>
      <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.35 }} className="flex items-start gap-2">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-sky-500"><Bot className="h-4 w-4" /></span>
        <span className="rounded-2xl rounded-tl-md bg-white/[0.08] px-3.5 py-2 leading-6 text-white/85">{t.aiA}</span>
      </motion.div>
    </div>
  )
}

function LangsVisual() {
  const words = [['RU', 'Привет'], ['KG', 'Салам'], ['EN', 'Hello']]
  return (
    <div className="mt-6 flex gap-2">
      {words.map(([code, word], i) => (
        <motion.div key={code} {...reveal} transition={{ ...reveal.transition, delay: 0.12 * i }} className="flex-1 rounded-2xl bg-white/[0.05] px-3 py-3 text-center">
          <p className="text-[11px] font-black tracking-widest text-[#D4B78E]">{code}</p>
          <p className="mt-1 text-sm font-semibold text-white/85">{word}</p>
        </motion.div>
      ))}
    </div>
  )
}

/* ── Page ─────────────────────────────────────────────────────────────────── */
function RegisterContent() {
  const router = useRouter()
  const cookieLang = useSyncExternalStore(noopSubscribe, readLangCookie, () => 'ru' as Lang)
  const [chosenLang, setLang] = useState<Lang | null>(null)
  const lang = chosenLang ?? cookieLang
  const [role, setRole] = useState<RoleId | null>(null)
  const [method, setMethod] = useState<'google' | 'email'>('google')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '', name: '' })
  const panelRef = useRef<HTMLDivElement>(null)
  const t = T[lang]
  const { status } = useSession()
  const signedIn = status === 'authenticated'
  const cabinetHref = `/${lang}/dashboard`

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { document.documentElement.lang = lang === 'kg' ? 'ky' : lang }, [lang])

  function changeLang(next: Lang) {
    setLang(next)
    setError('')
    saveLangCookie(next)
  }

  function chooseRole(next: RoleId) {
    setRole(next)
    setError('')
    setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80)
  }

  function continueToRoleForm() {
    if (role === 'student') router.push('/register/student')
    if (role === 'teacher') router.push('/register/teacher')
  }

  async function handleGoogleContinue() {
    if (!role) return
    if (role !== 'guest') { continueToRoleForm(); return }
    setError('')
    setLoading(true)
    try {
      localStorage.setItem('pending_role', role)
      await signIn('google', { callbackUrl: '/welcome' })
    } catch {
      setError(t.err.start)
      setLoading(false)
    }
  }

  async function handleEmailRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (role !== 'guest') { continueToRoleForm(); return }
    if (!formData.email || !formData.password || !formData.confirmPassword) return setError(t.err.fill)
    if (formData.password.length < 6) return setError(t.err.short)
    if (formData.password !== formData.confirmPassword) return setError(t.err.match)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return setError(t.err.email)

    setLoading(true)
    try {
      const email = formData.email.toLowerCase().trim()
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: formData.password, name: formData.name || email.split('@')[0], role: 'guest' }),
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem('pending_role', 'guest')
        const signInResult = await signIn('credentials', { email, password: formData.password, redirect: false })
        if (signInResult?.ok) {
          router.push('/welcome')
        } else {
          setError(t.err.okLogin)
          setTimeout(() => router.push('/auth/login'), 2000)
        }
      } else {
        setError(data.message || t.err.generic)
      }
    } catch {
      setError(t.err.net)
    } finally {
      setLoading(false)
    }
  }

  const roleCards: { id: RoleId; icon: React.ElementType; gradient: string }[] = [
    { id: 'student', icon: GraduationCap, gradient: 'from-sky-400 to-indigo-500' },
    { id: 'teacher', icon: BookOpen, gradient: 'from-[#D4B78E] to-[#8B6F47]' },
    { id: 'guest', icon: Users, gradient: 'from-emerald-400 to-teal-500' },
  ]
  const inputCls = 'w-full rounded-xl border border-white/15 bg-white/[0.06] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#D4B78E] focus:bg-white/[0.09] focus:ring-4 focus:ring-[#D4B78E]/15'
  const primaryBtn = 'flex h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#D4B78E] via-[#e8cfa5] to-[#C4A882] text-sm font-black text-[#1A2744] shadow-lg shadow-[#8B6F47]/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#8B6F47]/40 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <div className="lp-root relative min-h-screen overflow-x-clip font-sans antialiased">
      {/* background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1100px] overflow-hidden">
        <div className="lp-aurora left-[-10%] top-[-15%] h-[620px] w-[620px] bg-[#2f4a8a]" />
        <div className="lp-aurora right-[-12%] top-[5%] h-[560px] w-[560px] bg-[#8B6F47]" style={{ animationDelay: '-6s' }} />
        <div className="lp-aurora left-[30%] top-[40%] h-[480px] w-[480px] bg-[#5b3fa8]/70" style={{ animationDelay: '-11s' }} />
        <div className="lp-grid absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-[#0b1222]" />
      </div>

      {/* nav */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-white/10 bg-[#0b1222]/75 backdrop-blur-xl' : ''}`}>
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:h-20 sm:px-8">
          <a href="#top" aria-label="Bilimjolu" data-compact={signedIn} className="group"><Logo /></a>
          <div className="hidden items-center gap-1 lg:flex">
            {(Object.entries(t.nav) as [string, string][]).map(([id, label]) => (
              <a key={id} href={`#${id}`} className="rounded-full px-4 py-2 text-sm font-semibold text-white/65 transition hover:bg-white/5 hover:text-white">{label}</a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Language" className="flex rounded-full border border-white/12 bg-white/5 p-1">
              {(['ru', 'kg', 'en'] as const).map(code => (
                <button key={code} type="button" onClick={() => changeLang(code)} aria-pressed={lang === code}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-black uppercase transition sm:px-3 ${lang === code ? 'bg-[#D4B78E] text-[#1A2744]' : 'text-white/60 hover:text-white'}`}>{code}</button>
              ))}
            </div>
            {signedIn
              ? <Link href={cabinetHref} className="rounded-full bg-gradient-to-r from-[#D4B78E] to-[#C4A882] whitespace-nowrap px-3 py-2 text-xs sm:px-4 sm:text-sm font-black text-[#1A2744] transition hover:brightness-105">{t.cabinet}</Link>
              : <Link href="/auth/login" className="shrink-0 whitespace-nowrap rounded-full px-2 py-2 text-sm font-bold text-white/80 transition hover:text-white sm:px-4">{t.login}</Link>}
            <a href="#start" className="hidden rounded-full bg-white px-4 py-2 text-sm font-black text-[#1A2744] transition hover:bg-[#f4ecdf] sm:block">{t.start}</a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* hero */}
        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-28 sm:px-8 sm:pt-36 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-28">
          <div>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="lp-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white/80">
              <span className="relative flex h-2 w-2"><span className="lp-ping absolute inset-0 rounded-full bg-emerald-400" /><span className="relative h-2 w-2 rounded-full bg-emerald-400" /></span>
              {t.badge}
            </motion.p>
            <h1 className="mt-7 text-[2.6rem] font-black leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[3.9rem] xl:text-[4.4rem]">
              <motion.span key={`a-${lang}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.1 }} className="block">{t.h1a}</motion.span>
              <motion.span key={`b-${lang}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.25 }} className="lp-gradient-text block pb-2">{t.h1b}</motion.span>
            </h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.4 }} className="mt-6 max-w-xl text-base leading-8 text-white/65 sm:text-lg">{t.lead}</motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.55 }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#start" className="group inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D4B78E] via-[#ecd5ab] to-[#C4A882] px-7 text-sm font-black text-[#1A2744] shadow-[0_18px_50px_-12px_rgba(212,183,142,0.6)] transition hover:-translate-y-0.5">
                {t.ctaMain}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </a>
              <a href="#features" className="lp-glass inline-flex h-14 items-center justify-center rounded-2xl px-7 text-sm font-bold text-white transition hover:bg-white/10">{t.ctaSecond}</a>
            </motion.div>
            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.75 }} className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
              {t.trust.map(item => <li key={item} className="flex items-center gap-2 text-sm text-white/55"><CheckCircle2 className="h-4 w-4 text-[#D4B78E]" />{item}</li>)}
            </motion.ul>
          </div>
          <HeroMock t={t} />
        </section>

        {/* stats */}
        <section className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] md:grid-cols-4">
            {t.stats.map(([value, label], i) => (
              <motion.div key={label} {...reveal} transition={{ ...reveal.transition, delay: 0.08 * i }} className={`px-6 py-8 text-center ${i % 2 ? '' : 'border-r border-white/10'} ${i < 2 ? 'border-b border-white/10 md:border-b-0' : ''} ${i === 1 ? 'md:border-r' : ''}`}>
                <p className="lp-gradient-text text-4xl font-black tracking-tight sm:text-5xl">{value}</p>
                <p className="mt-2 text-sm font-semibold text-white/55">{label}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* subjects marquee */}
        <section id="subjects" className="relative scroll-mt-24 py-24 sm:py-32">
          <motion.div {...reveal} className="mx-auto max-w-3xl px-5 text-center">
            <h2 className="text-3xl font-black tracking-tight sm:text-5xl">{t.subjectsTitle}</h2>
            <p className="mt-5 text-base leading-8 text-white/60 sm:text-lg">{t.subjectsLead}</p>
          </motion.div>
          <div className="lp-marquee-wrap mt-14 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
            <div className="lp-marquee gap-5 py-4">
              {[...SUBJECTS, ...SUBJECTS].map((s, i) => (
                <div key={`${s.code}-${i}`} className="group relative w-52 shrink-0 overflow-hidden rounded-[28px] p-5 shadow-xl transition duration-500 hover:-translate-y-2" style={{ background: s.cardGradient, boxShadow: `0 24px 60px -24px ${s.colors.glow}` }}>
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full border-[18px] border-white/10" />
                  <div className="relative mx-auto h-28 w-28 transition duration-500 group-hover:scale-110"><SubjectIllustration code={s.code} /></div>
                  <p className="relative mt-3 text-lg font-black">{s.names[lang]}</p>
                  <p className="relative mt-1 text-xs leading-5 text-white/70">{s.tagline[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* features */}
        <section id="features" className="relative mx-auto max-w-7xl scroll-mt-24 px-5 sm:px-8">
          <motion.div {...reveal} className="max-w-2xl">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#D4B78E]">{t.featuresEyebrow}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{t.featuresTitle}</h2>
            <p className="mt-5 text-base leading-8 text-white/60 sm:text-lg">{t.featuresLead}</p>
          </motion.div>
          <div className="mt-12 grid gap-5 md:grid-cols-6">
            <motion.div {...reveal} className="md:col-span-4">
              <GlowCard className="h-full p-7 sm:p-8">
                <FeatureHead icon={ClipboardCheck} title={t.f.diary[0]} text={t.f.diary[1]} />
                <DiaryVisual lang={lang} />
              </GlowCard>
            </motion.div>
            <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }} className="md:col-span-2">
              <GlowCard className="h-full p-7 sm:p-8">
                <FeatureHead icon={Sparkles} title={t.f.ai[0]} text={t.f.ai[1]} />
                <AiVisual t={t} />
              </GlowCard>
            </motion.div>
            <motion.div {...reveal} className="md:col-span-2">
              <GlowCard className="h-full p-7 sm:p-8">
                <FeatureHead icon={Trophy} title={t.f.quiz[0]} text={t.f.quiz[1]} />
                <div className="mt-6 flex -space-x-4">
                  {SUBJECTS.slice(0, 5).map(s => (
                    <span key={s.code} className="h-16 w-16 rounded-2xl border-2 border-[#0b1222] p-1.5 transition hover:-translate-y-2" style={{ background: s.cardGradient }}><SubjectIllustration code={s.code} /></span>
                  ))}
                </div>
              </GlowCard>
            </motion.div>
            <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }} className="md:col-span-2">
              <GlowCard className="h-full p-7 sm:p-8">
                <FeatureHead icon={BookOpen} title={t.f.teacher[0]} text={t.f.teacher[1]} />
                <div className="mt-6 flex flex-wrap gap-2">
                  {[Star, CalendarDays, ClipboardCheck, ShieldCheck].map((Icon, i) => <span key={i} className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] text-[#D4B78E]"><Icon className="h-5 w-5" /></span>)}
                </div>
              </GlowCard>
            </motion.div>
            <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.2 }} className="md:col-span-2">
              <GlowCard className="h-full p-7 sm:p-8">
                <FeatureHead icon={Languages} title={t.f.langs[0]} text={t.f.langs[1]} />
                <LangsVisual />
              </GlowCard>
            </motion.div>
            <motion.div {...reveal} className="md:col-span-6">
              <GlowCard className="flex flex-col gap-6 p-7 sm:p-8 md:flex-row md:items-center">
                <div className="md:w-1/3"><FeatureHead icon={CalendarDays} title={t.f.schedule[0]} text={t.f.schedule[1]} /></div>
                <div className="grid flex-1 grid-cols-5 gap-2">
                  {['Пн', 'Вт', 'Ср', 'Чт', 'Пт'].map((d, i) => (
                    <div key={d} className="rounded-2xl bg-white/[0.05] p-2.5">
                      <p className="mb-2 text-center text-[11px] font-black text-white/45">{lang === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i] : lang === 'kg' ? ['Дш', 'Шш', 'Шр', 'Бш', 'Жм'][i] : d}</p>
                      {[0, 1, 2].map(j => {
                        const s = SUBJECTS[(i * 3 + j) % SUBJECTS.length]
                        return <div key={j} className="mb-1.5 truncate rounded-lg px-2 py-1.5 text-[10px] font-bold" style={{ background: `${s.colors.primary}33`, color: s.colors.text }}>{s.names[lang]}</div>
                      })}
                    </div>
                  ))}
                </div>
              </GlowCard>
            </motion.div>
          </div>
        </section>

        {/* how */}
        <section id="how" className="relative mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
          <motion.div {...reveal} className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black tracking-tight sm:text-5xl">{t.howTitle}</h2>
            <p className="mt-5 text-base leading-8 text-white/60 sm:text-lg">{t.howLead}</p>
          </motion.div>
          <div className="relative mt-14 grid gap-5 md:grid-cols-3">
            <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-10 hidden h-px bg-gradient-to-r from-transparent via-[#D4B78E]/50 to-transparent md:block" />
            {t.steps.map(([title, text], i) => (
              <motion.div key={title} {...reveal} transition={{ ...reveal.transition, delay: 0.12 * i }} className="relative text-center">
                <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#D4B78E]/30 bg-[#141d35] text-2xl font-black text-[#D4B78E] shadow-[0_0_60px_-10px_rgba(212,183,142,0.45)]">{i + 1}</span>
                <h3 className="mt-6 text-xl font-black">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-white/60">{text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* roles */}
        <section id="start" className="relative scroll-mt-20 px-5 pb-24 sm:px-8 sm:pb-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-20 mx-auto h-[420px] max-w-4xl rounded-full bg-[#8B6F47]/20 blur-[120px]" />
          <div className="relative mx-auto max-w-5xl">
            <motion.div {...reveal} className="text-center">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-[#D4B78E]">{t.rolesEyebrow}</p>
              <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">{t.rolesTitle}</h2>
              <p className="mt-4 text-base text-white/60 sm:text-lg">{t.rolesLead}</p>
            </motion.div>

            <div className="mt-12 grid gap-4 md:grid-cols-3" role="radiogroup" aria-label={t.rolesTitle}>
              {roleCards.map(({ id, icon: Icon, gradient }, i) => {
                const active = role === id
                return (
                  <motion.button key={id} type="button" role="radio" aria-checked={active} onClick={() => chooseRole(id)}
                    {...reveal} transition={{ ...reveal.transition, delay: 0.1 * i }}
                    whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }}
                    className={`group relative overflow-hidden rounded-3xl border p-7 text-left transition-colors duration-300 ${active ? 'border-[#D4B78E] bg-white/[0.09] shadow-[0_30px_80px_-30px_rgba(212,183,142,0.6)]' : 'border-white/10 bg-white/[0.04] hover:border-white/25'}`}>
                    <div className={`pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-2xl transition group-hover:opacity-40`} />
                    <div className="relative flex items-start justify-between">
                      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg`}><Icon className="h-7 w-7" /></span>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${active ? 'border-[#D4B78E] bg-[#D4B78E]' : 'border-white/25'}`}>{active && <CheckCircle2 className="h-4 w-4 text-[#1A2744]" strokeWidth={3} />}</span>
                    </div>
                    <h3 className="relative mt-6 text-2xl font-black">{t.roles[id][0]}</h3>
                    <p className="relative mt-2 text-sm leading-6 text-white/60">{t.roles[id][1]}</p>
                  </motion.button>
                )
              })}
            </div>

            <div ref={panelRef} className="mx-auto mt-6 max-w-xl scroll-mt-28">
              <AnimatePresence mode="wait">
                {role && (
                  <motion.div key={role} initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }}
                    className="lp-glass rounded-3xl p-6 shadow-2xl sm:p-8">
                    {error && (
                      <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span>
                      </div>
                    )}

                    {role !== 'guest' ? (
                      <>
                        <p className="text-sm leading-7 text-white/70">{role === 'student' ? t.studentNote : t.teacherNote}</p>
                        <button type="button" onClick={continueToRoleForm} className={`${primaryBtn} mt-5`}>
                          {role === 'student' ? t.goStudent : t.goTeacher}<ArrowRight className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="mb-6 flex gap-1 rounded-2xl bg-white/[0.06] p-1">
                          {(['google', 'email'] as const).map(m => (
                            <button key={m} type="button" onClick={() => { setMethod(m); setError('') }}
                              className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition ${method === m ? 'bg-white text-[#1A2744] shadow' : 'text-white/60 hover:text-white'}`}>
                              {m === 'google' ? 'Google' : t.emailTab}
                            </button>
                          ))}
                        </div>
                        {method === 'google' ? (
                          <button type="button" onClick={handleGoogleContinue} disabled={loading} className="flex h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-white text-sm font-black text-[#1A2744] shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:opacity-60">
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon />}
                            {loading ? t.going : t.google}
                          </button>
                        ) : (
                          <form onSubmit={handleEmailRegister} className="space-y-4" noValidate>
                            <Field label={t.name} icon={User}>
                              <input type="text" autoComplete="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder={t.namePh} className={inputCls} />
                            </Field>
                            <Field label={t.email} icon={Mail} required>
                              <input type="email" autoComplete="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="your@email.com" className={inputCls} />
                            </Field>
                            <Field label={t.password} icon={Lock} required>
                              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder={t.passwordPh} className={`${inputCls} pr-11`} />
                              <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? t.hide : t.show} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                            </Field>
                            <Field label={t.confirm} icon={Lock} required>
                              <input type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" required value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} placeholder={t.confirm} className={`${inputCls} pr-11`} />
                              <button type="button" onClick={() => setShowConfirmPassword(v => !v)} aria-label={showConfirmPassword ? t.hide : t.show} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white">{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                            </Field>
                            <button type="submit" disabled={loading} className={primaryBtn}>
                              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <User className="h-5 w-5" />}
                              {loading ? t.registering : t.register}
                            </button>
                          </form>
                        )}
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              <p className="mt-6 text-center text-sm text-white/55">
                {signedIn
                  ? <>{t.signedIn}{' '}<Link href={cabinetHref} className="font-black text-[#D4B78E] hover:underline">{t.cabinet}</Link></>
                  : <>{t.already}{' '}<Link href="/auth/login" className="font-black text-[#D4B78E] hover:underline">{t.login}</Link></>}
              </p>
            </div>
          </div>
        </section>

        {/* contacts */}
        <section id="contacts" className="relative mx-auto max-w-7xl scroll-mt-24 px-5 pb-16 sm:px-8">
          <motion.div {...reveal} className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-[#1A2744] via-[#1d2b4f] to-[#3a2f24] p-8 sm:p-12">
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[44px] border-[#D4B78E]/10" />
            <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">{t.contactsTitle}</h2>
                <p className="mt-4 max-w-lg text-base leading-8 text-white/65">{t.contactsLead}</p>
                <a href="#start" className="mt-8 inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-black text-[#1A2744] transition hover:-translate-y-0.5">{t.start}<ArrowRight className="h-4 w-4" /></a>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <ContactLink href={SCHOOL.map} icon={MapPin} title={t.address} sub={t.route} />
                <ContactLink href={SCHOOL.phoneHref} icon={Phone} title={SCHOOL.phone} sub="Bilimjolu" />
                <ContactLink href={SCHOOL.whatsapp} icon={MessageCircle} title="WhatsApp" sub={SCHOOL.phone} />
                <ContactLink href={SCHOOL.instagram} icon={InstagramIcon} title="Instagram" sub="@bilim__jolu" />
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-white/45 sm:flex-row sm:px-8">
          <Logo />
          <p>© {new Date().getFullYear()} Bilimjolu. {t.rights}</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureHead({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return (
    <>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D4B78E]/25 to-[#8B6F47]/10 text-[#D4B78E] ring-1 ring-[#D4B78E]/25"><Icon className="h-6 w-6" /></span>
      <h3 className="mt-5 text-xl font-black">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-white/60">{text}</p>
    </>
  )
}

function Field({ label, icon: Icon, required, children }: { label: string; icon: React.ElementType; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-white/60">{label}{required && <span className="text-[#D4B78E]"> *</span>}</span>
      <span className="relative block">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
        {children}
      </span>
    </label>
  )
}

function ContactLink({ href, icon: Icon, title, sub }: { href: string; icon: React.ElementType; title: string; sub: string }) {
  const external = href.startsWith('http')
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition hover:border-[#D4B78E]/40 hover:bg-white/[0.09]">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D4B78E]/15 text-[#D4B78E] transition group-hover:scale-110"><Icon className="h-5 w-5" /></span>
      <span className="min-w-0"><span className="block truncate text-sm font-bold">{title}</span><span className="block truncate text-xs text-white/50">{sub}</span></span>
    </a>
  )
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterContent />
    </Suspense>
  )
}
