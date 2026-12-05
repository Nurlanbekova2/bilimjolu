import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, GraduationCap, BookOpen, LogIn } from 'lucide-react'
import { hasLocale, type Locale } from '@/app/i18n/config'

const COPY: Record<Locale, {
  who: string
  subtitle: string
  student: string
  studentDesc: string
  teacher: string
  teacherDesc: string
  action: string
  orSignIn: string
  signIn: string
  home: string
}> = {
  ru: {
    who: 'Кто вы?',
    subtitle: 'Выберите свою роль — мы откроем нужную форму регистрации.',
    student: 'Ученик',
    studentDesc: 'Укажите имя, класс и email Google для входа в личный кабинет.',
    teacher: 'Учитель',
    teacherDesc: 'Заполните профиль, предмет, стаж и войдите через Google.',
    action: 'Продолжить',
    orSignIn: 'Уже зарегистрированы?',
    signIn: 'Войти в кабинет',
    home: 'На главную',
  },
  kg: {
    who: 'Кимсиз?',
    subtitle: 'Өзүңүздүн ролуңузду тандаңыз — биз тиешелүү катталуу формасын ачабыз.',
    student: 'Окуучу',
    studentDesc: 'Атыңызды, классыңызды жана кирүү үчүн Google email дарегиңизди жазыңыз.',
    teacher: 'Мугалим',
    teacherDesc: 'Профилиңизди, предметиңизди, стажыңызды толтуруп, Google менен кириңиз.',
    action: 'Улантуу',
    orSignIn: 'Катталгансызбы?',
    signIn: 'Жеке кабинетке кирүү',
    home: 'Башкы бет',
  },
  en: {
    who: 'Who are you?',
    subtitle: 'Choose your role and we will open the right registration form.',
    student: 'Student',
    studentDesc: 'Enter your name, grade, and Google email to access your account.',
    teacher: 'Teacher',
    teacherDesc: 'Fill in your profile, subject, experience, and sign in with Google.',
    action: 'Continue',
    orSignIn: 'Already registered?',
    signIn: 'Sign in to my account',
    home: 'Home',
  },
}

const ROLES = [
  {
    key: 'student' as const,
    icon: GraduationCap,
    route: '/register/student',
    gradient: 'linear-gradient(135deg,#1A2744,#243358)',
    delay: '0ms',
  },
  {
    key: 'teacher' as const,
    icon: BookOpen,
    route: '/register/teacher',
    gradient: 'linear-gradient(135deg,#2D5A2D,#1A3A1A)',
    delay: '80ms',
  },
] as const

const PAGE_BG = 'linear-gradient(135deg,#1A2744 0%,#243358 55%,#8B6F47 100%)'

// Content depends on the locale in the URL, so it is read inside <Suspense>.
export default function RegisterPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  return (
    <Suspense fallback={<main className="min-h-screen" style={{ background: PAGE_BG }} />}>
      <RegisterContent params={params} />
    </Suspense>
  )
}

async function RegisterContent({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = COPY[lang]

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-5 py-16"
      style={{ background: PAGE_BG }}
    >
      <Link
        href={`/${lang}`}
        className="absolute top-6 left-6 inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.home}
      </Link>

      <div
        className="page-enter w-full max-w-2xl rounded-3xl border shadow-2xl px-7 py-10 sm:px-12 sm:py-14"
        style={{ background: 'rgba(255,255,255,0.97)', borderColor: '#E2D9CB' }}
      >
        <div className="flex items-center gap-3 mb-10">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow"
            style={{ background: 'linear-gradient(135deg,#1A2744,#243358)' }}
          >
            <GraduationCap className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <span className="text-lg font-black" style={{ color: '#1A2744' }}>Bilimjolu</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black mb-3" style={{ color: '#1A2744' }}>
          {t.who}
        </h1>
        <p className="text-base mb-10" style={{ color: '#6B6860' }}>{t.subtitle}</p>

        <div className="grid gap-4 sm:grid-cols-2">
          {ROLES.map(({ key, icon: Icon, route, gradient, delay }) => (
            <Link
              key={key}
              href={route}
              className="card-enter interactive-card group flex flex-col rounded-2xl border p-6 hover:border-[#1A2744] transition-all"
              style={{
                borderColor: '#E2D9CB',
                background: '#FAF8F5',
                animationDelay: delay,
              }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-md transition-transform duration-300 group-hover:scale-110"
                style={{ background: gradient }}
              >
                <Icon className="h-7 w-7 text-white" strokeWidth={2} />
              </div>
              <h2 className="text-xl font-black mb-2" style={{ color: '#1A2744' }}>
                {t[key]}
              </h2>
              <p className="text-sm leading-relaxed flex-1" style={{ color: '#6B6860' }}>
                {t[`${key}Desc`]}
              </p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm font-black" style={{ color: '#1A2744' }}>
                  {t.action}
                </span>
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl transition-transform duration-300 group-hover:translate-x-1"
                  style={{ background: '#1A2744' }}
                >
                  <ArrowRight className="h-4 w-4 text-white" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex items-center gap-3 pt-8 border-t" style={{ borderColor: '#E2D9CB' }}>
          <LogIn className="h-4 w-4 flex-shrink-0" style={{ color: '#8B6F47' }} />
          <span className="text-sm" style={{ color: '#6B6860' }}>{t.orSignIn}</span>
          <Link
            href={`/auth/login?callbackUrl=/${lang}/dashboard`}
            className="text-sm font-black hover:underline"
            style={{ color: '#1A2744' }}
          >
            {t.signIn} →
          </Link>
        </div>
      </div>
    </main>
  )
}
