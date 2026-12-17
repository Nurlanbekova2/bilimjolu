import { CabinetShell } from './cabinet'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { getLinkedTeacher } from '@/lib/teacher-profile'

// Sidebar + header stay in place on every cabinet page; only the content changes.
export default async function CabinetLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  // Simply check authentication (middleware already does this, but double-check)
  const session = await auth()
  
  if (!session?.user?.id) {
    // This should not happen due to middleware, but just in case
    return null
  }

  const { lang } = await params
  const [student, employee, studentRole] = await Promise.all([
    prisma.student.findUnique({ where: { userId: session.user.id }, select: { id: true } }),
    getLinkedTeacher(session.user.id, session.user.email),
    prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'student' } }, select: { id: true } }),
  ])
  if (employee?.isTeacher && ['active', 'pending'].includes(employee.status)) redirect(`/${lang}/dashboard/teacher`)
  if (student && studentRole) return <CabinetShell>{children}</CabinetShell>
  redirect(`/${lang}/dashboard?role=guest`)
}
