import { notFound, redirect } from 'next/navigation'
import { hasLocale, type Locale } from '@/app/i18n/config'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import GuestDashboard from '@/app/components/GuestDashboard'
import { getLinkedTeacher } from '@/lib/teacher-profile'
import { getLinkedStudent, hasPendingStudentApplication } from '@/lib/student-profile'

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ role?: string }>
}) {
  const { lang } = await params
  const { role: selectedRole } = await searchParams
  
  if (!hasLocale(lang)) notFound()

  const session = await auth()
  
  if (!session?.user?.id) {
    // Не авторизован - редирект на логин
    redirect(`/auth/login?reauth=1&callbackUrl=/${lang}/dashboard`)
  }

  // Re-link an approved teacher application when the user's account existed
  // before admin approval (or the account was created with email/password).
  const linkedTeacher = await getLinkedTeacher(session.user.id, session.user.email)

  // Получаем все роли пользователя после возможного сопоставления профиля
  const userRoles = await prisma.userRole.findMany({
    where: { userId: session.user.id },
    include: { role: true }
  })

  const roleCodes = userRoles.map(ur => ur.role.code)
  
  // Проверяем является ли пользователь учителем
  const employee = linkedTeacher
  const isTeacher = !!employee?.isTeacher && employee.status === 'active'
  const isPendingTeacher = !!employee?.isTeacher && employee.status === 'pending'
  if (selectedRole === 'teacher' && (isTeacher || isPendingTeacher)) redirect(`/${lang}/dashboard/teacher`)
  
  // Если пользователь учитель и явно не выбрал роль ученика/гостя, редиректим на teacher dashboard
  if ((isTeacher || isPendingTeacher) && !selectedRole) {
    redirect(`/${lang}/dashboard/teacher`)
  }
  
  // Проверяем является ли пользователь учеником (и привязываем одобренную заявку по email)
  const student = await getLinkedStudent(session.user.id, session.user.email)
  const isStudent = student?.status === 'active' &&
    (roleCodes.includes('student') || !!(await prisma.userRole.findFirst({
      where: { userId: session.user.id, role: { code: 'student' } },
      select: { id: true },
    })))
  const pendingStudent = !isStudent && await hasPendingStudentApplication(session.user.email)

  // Определяем доступные роли для переключателя
  const availableRoles: Array<'student' | 'teacher' | 'guest'> = []
  
  if (isStudent) availableRoles.push('student')
  if (isTeacher) availableRoles.push('teacher')
  // Guest is a presentation mode, not a privileged account role.
  availableRoles.push('guest')

  // Определяем текущую роль
  let currentRole: 'student' | 'teacher' | 'guest'
  if (selectedRole === 'guest') {
    currentRole = 'guest'
  } else if (selectedRole === 'student' && isStudent) {
    currentRole = 'student'
  } else if (isStudent) {
    currentRole = 'student'
  } else {
    currentRole = 'guest'
  }

  // Если явно выбрана роль гостя или пользователь только гость
  if (currentRole === 'guest') {
    return <GuestDashboard lang={lang as Locale} availableRoles={availableRoles} currentRole="guest" pendingStudent={pendingStudent} />
  }

  // The localized cabinet is the single source of truth for student features.
  if (currentRole === 'student') redirect(`/${lang}`)
  return <GuestDashboard lang={lang as Locale} availableRoles={availableRoles} currentRole="guest" pendingStudent={pendingStudent} />
}
