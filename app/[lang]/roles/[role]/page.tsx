import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, BookOpen, GraduationCap } from 'lucide-react'
import { getLandingDict, hasLocale, type Locale } from '@/app/i18n/dictionaries'

const roleIndexes = { student: 0, teacher: 1 } as const
type Role = keyof typeof roleIndexes

const copy: Record<Locale, Record<Role, { heading: string; description: string; action: string; portal: string }>> = {
  ru: {
    student: {
      heading: 'Страница ученика',
      description: 'Здесь ученик сможет открыть свой личный кабинет после регистрации и входа через Google.',
      action: 'Зарегистрироваться ученику',
      portal: 'Войти в кабинет ученика',
    },
    teacher: {
      heading: 'Страница учителя',
      description: 'Учитель регистрирует свой email Google и использует его для безопасного входа в личный кабинет.',
      action: 'Зарегистрироваться учителю',
      portal: 'Войти в кабинет учителя',
    },
  },
  kg: {
    student: {
      heading: 'Окуучунун баракчасы',
      description: 'Окуучу катталып, Google аркылуу киргенден кийин жеке кабинетин ача алат.',
      action: 'Окуучу катары катталуу',
      portal: 'Окуучунун кабинетине кирүү',
    },
    teacher: {
      heading: 'Мугалимдин баракчасы',
      description: 'Мугалим Google email менен катталып, ошол дарек аркылуу жеке кабинетине коопсуз кирет.',
      action: 'Мугалим катары катталуу',
      portal: 'Мугалимдин кабинетине кирүү',
    },
  },
  en: {
    student: {
      heading: 'Student page',
      description: 'Students can open their personal dashboard after registering and signing in with Google.',
      action: 'Register as a student',
      portal: 'Open student dashboard',
    },
    teacher: {
      heading: 'Teacher page',
      description: 'Teachers register their Google email and use it to securely access their personal dashboard.',
      action: 'Register as a teacher',
      portal: 'Open teacher dashboard',
    },
  },
}

const roleIcons = { student: GraduationCap, teacher: BookOpen }
const registrationPaths: Record<Role, string> = {
  student: '/register/student',
  teacher: '/register/teacher',
}

// export const instant = false  // Отключено из-за конфликта

export function generateStaticParams() {
  return Object.keys(roleIndexes).map(role => ({ role }))
}

export default async function PublicRolePage({
  params,
}: {
  params: Promise<{ lang: string; role: string }>
}) {
  const { lang, role: rawRole } = await params
  if (!hasLocale(lang) || !(rawRole in roleIndexes)) notFound()
  const role = rawRole as Role
  const dict = await getLandingDict(lang)
  const roleInfo = dict.roles.items[roleIndexes[role]]
  const text = copy[lang][role]
  const Icon = roleIcons[role]
  const dashboardPath = `/${lang}/dashboard/${role}`
  const registerPath = registrationPaths[role]

  return (
    <main className="page-enter min-h-screen bg-[#FAF8F5] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href={`/${lang}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[#6B6860] hover:text-[#1A2744]">
          <ArrowLeft className="h-4 w-4" />
          {lang === 'kg' ? 'Башкы бет' : lang === 'en' ? 'Home' : 'На главную'}
        </Link>
        <nav className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#E2D9CB] bg-white p-2" aria-label="Role navigation">
          {(['student', 'teacher'] as const).map(roleName => {
            const RoleIcon = roleIcons[roleName]
            const label = lang === 'kg'
              ? roleName === 'student' ? 'Окуучу' : 'Мугалим'
              : lang === 'en'
                ? roleName === 'student' ? 'Student' : 'Teacher'
                : roleName === 'student' ? 'Ученик' : 'Учитель'
            return (
              <Link
                key={roleName}
                href={`/${lang}/roles/${roleName}`}
                aria-label={label}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-black transition ${
                  roleName === role ? 'bg-[#1A2744] text-white' : 'text-[#1A2744] hover:bg-[#FAF8F5]'
                }`}
              >
                <RoleIcon className="h-5 w-5" />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>
        <section className="role-card card-enter mt-8 rounded-3xl border border-[#E2D9CB] bg-white p-7 shadow-sm sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1A2744] text-white">
            <Icon className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-3xl font-black text-[#1A2744]">{text.heading}</h1>
          <p className="mt-3 text-lg leading-relaxed text-[#6B6860]">{text.description}</p>
          <h2 className="mt-8 text-xl font-black text-[#1A2744]">{roleInfo.title}</h2>
          <ul className="mt-4 space-y-3">
            {roleInfo.features.map(feature => (
              <li key={feature} className="flex gap-3 text-[#4B5563]">
                <span className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-[#8B6F47]" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href={registerPath}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A2744] px-5 py-3 font-bold text-white hover:bg-[#243358]">
              {text.action}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={`/auth/login?callbackUrl=${encodeURIComponent(dashboardPath)}`}
              className="inline-flex items-center justify-center rounded-xl border border-[#E2D9CB] px-5 py-3 font-bold text-[#1A2744] hover:bg-[#FAF8F5]">
              {text.portal}
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
