import { notFound, redirect } from 'next/navigation'
import { hasLocale, type Locale } from '@/app/i18n/config'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import StudentDashboard from '@/app/components/StudentDashboard'
import GuestDashboard from '@/app/components/GuestDashboard'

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
    redirect('/auth/login')
  }

  // Получаем все роли пользователя
  const userRoles = await prisma.userRole.findMany({
    where: { userId: session.user.id },
    include: { role: true }
  })

  const roleCodes = userRoles.map(ur => ur.role.code)
  
  // Проверяем является ли пользователь учителем
  const isTeacher = roleCodes.includes('teacher')
  
  // Если пользователь учитель и явно не выбрал роль ученика/гостя, редиректим на teacher dashboard
  if (isTeacher && !selectedRole) {
    redirect(`/${lang}/dashboard/teacher`)
  }
  
  // Проверяем является ли пользователь учеником
  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
    select: { id: true }
  })
  const isStudent = !!student

  // Определяем доступные роли для переключателя
  const availableRoles: Array<'student' | 'teacher' | 'guest'> = []
  
  if (isStudent) availableRoles.push('student')
  if (isTeacher) availableRoles.push('teacher')
  // Гость доступен всегда как запасной вариант
  if (!isStudent && !isTeacher) availableRoles.push('guest')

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
    return <GuestDashboard lang={lang as Locale} availableRoles={availableRoles} currentRole="guest" />
  }

  // Ученики видят полный dashboard
  return <StudentDashboard lang={lang as Locale} availableRoles={availableRoles} currentRole="student" />
}
