import { CabinetShell } from './cabinet'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

// Sidebar + header stay in place on every cabinet page; only the content changes.
export default async function CabinetLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  // Simply check authentication (middleware already does this, but double-check)
  const session = await auth()
  
  if (!session?.user?.id) {
    // This should not happen due to middleware, but just in case
    return null
  }

  const { lang } = await params
  const [student, employee, teacherRole, studentRole] = await Promise.all([
    prisma.student.findUnique({ where: { userId: session.user.id }, select: { id: true } }),
    prisma.employee.findUnique({ where: { userId: session.user.id }, select: { id: true, isTeacher: true, status: true } }),
    prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } }),
    prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'student' } }, select: { id: true } }),
  ])
  if (student && studentRole) return <CabinetShell>{children}</CabinetShell>
  if (employee?.isTeacher && employee.status === 'active' && teacherRole) redirect(`/${lang}/dashboard/teacher`)
  redirect(`/${lang}/dashboard?role=guest`)
}
