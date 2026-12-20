'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle2, GraduationCap, Lock, UserRound, UsersRound } from 'lucide-react'

type Role = 'student' | 'teacher' | 'guest'
type Lang = 'ru' | 'kg' | 'en'

const T = {
  ru: {
    title: 'Выбор роли', hint: 'Переключайтесь между кабинетами, которые вам доступны.',
    current: 'Вы здесь', open: 'Перейти', locked: 'Доступ открывает администрация',
    student: ['Ученик', 'Оценки, расписание, предметы и тесты'],
    teacher: ['Учитель', 'Журнал оценок, задания и классы'],
    guest: ['Гость', 'О школе, предметы, новости и карта'],
  },
  kg: {
    title: 'Ролду тандоо', hint: 'Сизге жеткиликтүү кабинеттердин ортосунда которулуңуз.',
    current: 'Сиз бул жердесиз', open: 'Өтүү', locked: 'Кирүүнү администрация ачат',
    student: ['Окуучу', 'Баалар, жадыбал, предметтер жана тесттер'],
    teacher: ['Мугалим', 'Баалар журналы, тапшырмалар жана класстар'],
    guest: ['Конок', 'Мектеп, предметтер, жаңылыктар жана карта'],
  },
  en: {
    title: 'Choose a role', hint: 'Switch between the cabinets available to you.',
    current: 'You are here', open: 'Open', locked: 'Access is granted by the school',
    student: ['Student', 'Grades, timetable, subjects and quizzes'],
    teacher: ['Teacher', 'Gradebook, assignments and classes'],
    guest: ['Guest', 'About the school, subjects, news and map'],
  },
}

const ICONS = { student: GraduationCap, teacher: UsersRound, guest: UserRound }
const GRADIENTS = {
  student: 'linear-gradient(145deg,#1e3a8a,#4f46e5)',
  teacher: 'linear-gradient(145deg,#5a4426,#a8854f)',
  guest: 'linear-gradient(145deg,#065f46,#0d9488)',
}

/** Role cards for the cabinet home pages. Roles the account does not have are shown locked. */
export default function RoleCards({ currentRole, availableRoles, lang, brand = false }: { currentRole: Role; availableRoles: Role[]; lang: Lang; /** Navy and gold instead of a colour per role. */ brand?: boolean }) {
  const t = T[lang] ?? T.ru
  const hrefs: Record<Role, string> = { student: `/${lang}`, teacher: `/${lang}/dashboard/teacher`, guest: `/${lang}/dashboard?role=guest` }

  return (
    <section aria-label={t.title}>
      <h2 className="text-lg font-black">{t.title}</h2>
      <p className="mb-3 mt-1 text-sm opacity-70">{t.hint}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(['student', 'teacher', 'guest'] as const).map(role => {
          const Icon = ICONS[role]
          const isCurrent = role === currentRole
          const isOpen = isCurrent || availableRoles.includes(role)
          const body = (
            <>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${brand ? 'bg-[#D4B78E]/20 text-[#D4B78E]' : 'bg-white/15'}`}><Icon className="h-6 w-6" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-black sm:text-lg">{t[role][0]}</span>
                <span className="mt-0.5 hidden text-sm leading-5 text-white/80 sm:block">{t[role][1]}</span>
                <span className="mt-0.5 block text-xs font-bold text-white/90 sm:mt-2">{isCurrent ? t.current : isOpen ? t.open : t.locked}</span>
              </span>
              {isCurrent ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : isOpen ? <ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" /> : <Lock className="h-5 w-5 shrink-0" />}
            </>
          )
          const look = !brand ? { background: GRADIENTS[role] }
            : isCurrent ? { background: 'linear-gradient(145deg,#1A2744,#8B6F47)' } : { background: 'linear-gradient(145deg,#16213c,#243358)' }
          const cls = `group flex items-center gap-3 rounded-2xl p-3.5 sm:items-start sm:p-5 text-left text-white ${isCurrent ? 'ring-2 ring-[#D4B78E]' : ''}`
          return isOpen && !isCurrent
            ? <Link key={role} href={hrefs[role]} className={`${cls} transition hover:-translate-y-1 hover:shadow-xl`} style={look}>{body}</Link>
            : <div key={role} aria-current={isCurrent || undefined} className={`${cls} ${isOpen ? '' : 'opacity-60 grayscale'}`} style={look}>{body}</div>
        })}
      </div>
    </section>
  )
}
