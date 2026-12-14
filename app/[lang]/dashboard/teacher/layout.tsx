import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export default async function TeacherDashboardLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const session = await auth()
  if (!session?.user?.id) redirect('/auth/login')
  const [role, employee] = await Promise.all([
    prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } }),
    prisma.employee.findUnique({ where: { userId: session.user.id }, select: { isTeacher: true, status: true } }),
  ])
  if (!role || !employee?.isTeacher || employee.status !== 'active') redirect(`/${lang}/dashboard?role=guest`)
  return children
}
