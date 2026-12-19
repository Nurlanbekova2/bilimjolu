import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { getLinkedTeacher } from '@/lib/teacher-profile'

export type ActiveTeacher = { userId: string; employee: { id: string } }

/**
 * Resolve the signed-in, admin-approved teacher for an API route.
 * Returns `{ response }` with a ready 401/403 when access is not allowed.
 */
export async function requireActiveTeacher(): Promise<ActiveTeacher | { response: NextResponse }> {
  const session = await auth()
  if (!session?.user?.id) {
    return { response: NextResponse.json({ success: false, message: 'Требуется вход' }, { status: 401 }) }
  }
  const employee = await getLinkedTeacher(session.user.id, session.user.email)
  const role = await prisma.userRole.findFirst({
    where: { userId: session.user.id, role: { code: 'teacher' } },
    select: { id: true },
  })
  if (!role || !employee?.isTeacher || employee.status !== 'active') {
    return { response: NextResponse.json({ success: false, message: 'Доступ только для подтверждённых учителей' }, { status: 403 }) }
  }
  return { userId: session.user.id, employee: { id: employee.id } }
}

/** IDs of every class the teacher teaches in or leads as homeroom teacher. */
export async function teacherClassIds(employeeId: string) {
  const [subjects, homeroom] = await Promise.all([
    prisma.classSubject.findMany({ where: { teacherId: employeeId }, select: { classId: true } }),
    prisma.class.findMany({ where: { homeroomTeacherId: employeeId }, select: { id: true } }),
  ])
  return [...new Set([...subjects.map(s => s.classId), ...homeroom.map(c => c.id)])]
}

export function langParam(url: string) {
  const lang = new URL(url).searchParams.get('lang')
  return lang === 'kg' || lang === 'en' ? lang : 'ru'
}
