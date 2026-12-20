import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { getLinkedTeacher } from '@/lib/teacher-profile'

export default async function TeacherDashboardLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const session = await auth()
  if (!session?.user?.id) redirect(`/auth/login?reauth=1&callbackUrl=/${lang}/dashboard/teacher`)
  const employee = await getLinkedTeacher(session.user.id, session.user.email)
  const role = await prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } })
  const isPendingTeacher = employee?.isTeacher && employee.status === 'pending'
  if (!employee?.isTeacher || (!isPendingTeacher && (!role || employee.status !== 'active'))) redirect(`/${lang}/dashboard?role=guest`)
  return children
}
