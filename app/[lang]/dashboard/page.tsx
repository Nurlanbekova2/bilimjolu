import { notFound } from 'next/navigation'
import { hasLocale, type Locale } from '@/app/i18n/config'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import StudentDashboard from '@/app/components/StudentDashboard'
import GuestDashboard from '@/app/components/GuestDashboard'

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  // Проверяем является ли пользователь учеником
  const session = await auth()
  let isStudent = false
  
  if (session?.user?.id) {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true }
    })
    isStudent = !!student
  }

  // Гости видят упрощенный интерфейс без персональных данных
  if (!isStudent) {
    return <GuestDashboard lang={lang as Locale} />
  }

  // Ученики видят полный dashboard
  return <StudentDashboard lang={lang as Locale} />
}
