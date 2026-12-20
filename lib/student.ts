import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * The logged-in student and their current class.
 * Returns { status: 'unauthenticated' } / { status: 'not-student' } when not applicable.
 */
export async function getCurrentStudent() {
  const session = await auth()
  if (!session?.user?.id) return { status: 'unauthenticated' as const }
  if (!await hasStudentRole(session.user.id)) return { status: 'not-student' as const }

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
    select: {
      id: true, firstName: true, lastName: true,
      classEnrollments: {
        where: { status: 'active' },
        take: 1,
        select: { class: { select: { id: true, name: true, academicYearId: true } } },
      },
    },
  })
  if (!student) return { status: 'not-student' as const }

  return {
    status: 'ok' as const,
    userId: session.user.id,
    student: { id: student.id, firstName: student.firstName, lastName: student.lastName },
    class: student.classEnrollments[0]?.class ?? null,
  }
}

export async function hasStudentRole(userId: string) {
  return !!(await prisma.userRole.findFirst({ where: { userId, role: { code: 'student' } }, select: { id: true } }))
}
