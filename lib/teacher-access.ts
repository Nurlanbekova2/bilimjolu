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

/** The student's active enrollment, if the teacher teaches or leads that class. */
export async function teacherStudentEnrollment(employeeId: string, studentId: string) {
  return prisma.classEnrollment.findFirst({
    where: {
      studentId, status: 'active',
      class: { OR: [{ homeroomTeacherId: employeeId }, { classSubjects: { some: { teacherId: employeeId } } }] },
    },
    select: { classId: true, academicYearId: true },
  })
}

/** The term that contains today, otherwise the latest one that has already started. */
export async function currentTerm(academicYearId: string) {
  const terms = await prisma.academicTerm.findMany({ where: { academicYearId }, orderBy: { startDate: 'asc' }, select: { id: true, name: true, startDate: true, endDate: true } })
  return pickCurrentTerm(terms)
}

export function pickCurrentTerm<T extends { startDate: Date; endDate: Date }>(terms: T[]): T | null {
  const now = Date.now()
  return terms.find(t => t.startDate.getTime() <= now && now <= t.endDate.getTime() + 86_400_000)
    ?? terms.filter(t => t.startDate.getTime() <= now).pop()
    ?? null
}

export const MAX_POINTS = 50

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0]

/** Add XP and leave a dated record, so the student and the school can see who gave it and why. */
export async function awardPoints(tx: Tx, input: { studentId: string; academicYearId: string; authorUserId: string; amount: number; reason: string }) {
  const student = await tx.student.update({
    where: { id: input.studentId },
    data: { experiencePoints: { increment: input.amount } },
    select: { experiencePoints: true },
  })
  await tx.behaviorNote.create({
    data: {
      studentId: input.studentId, academicYearId: input.academicYearId, authorUserId: input.authorUserId,
      category: 'positive', title: `+${input.amount} XP`, description: input.reason,
    },
  })
  return student.experiencePoints
}

/** A whole number of points from 1 to MAX_POINTS, or null. */
export function parsePoints(value: unknown): number | null {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= MAX_POINTS ? n : null
}
