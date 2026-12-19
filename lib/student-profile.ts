import { prisma } from '@/lib/prisma'
import { ownsEmail } from '@/lib/verified-email'

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0]

/**
 * Link a uniquely matching, approved student application to the signed-in
 * account by email and make sure the account carries the student role.
 *
 * Runs on every cabinet visit, so a student whose application is approved
 * while they are already signed in gets the cabinet without signing in again.
 */
export async function getLinkedStudent(userId: string, email?: string | null) {
  let student = await prisma.student.findUnique({
    where: { userId },
    select: { id: true, status: true },
  })

  if (!student && email && await ownsEmail(userId)) {
    const normalizedEmail = email.trim().toLowerCase()
    const matches = await prisma.student.findMany({
      where: {
        userId: null,
        status: 'active',
        notes: { contains: `"studentEmail":${JSON.stringify(normalizedEmail)}` },
      },
      take: 2,
      select: { id: true, status: true },
    })

    // Do not guess when duplicate applications exist.
    if (matches.length === 1) {
      try {
        const linked = await prisma.student.updateMany({
          where: { id: matches[0].id, userId: null },
          data: { userId },
        })
        if (linked.count === 1) student = matches[0]
      } catch (error) {
        console.error('[student-profile] Could not link approved profile:', error)
      }
      if (!student) {
        student = await prisma.student.findUnique({ where: { userId }, select: { id: true, status: true } })
      }
    }
  }

  if (student?.status === 'active') {
    await prisma.$transaction(tx => ensureStudentRole(tx, userId))
  }

  return student
}

/** Is there a pending (not yet approved) student application for this email? */
export async function hasPendingStudentApplication(email?: string | null) {
  if (!email) return false
  const normalizedEmail = email.trim().toLowerCase()
  const pending = await prisma.student.findFirst({
    where: {
      status: 'pending',
      notes: { contains: `"studentEmail":${JSON.stringify(normalizedEmail)}` },
    },
    select: { id: true },
  })
  return !!pending
}

async function ensureStudentRole(tx: TxClient, userId: string) {
  const role = await tx.role.upsert({
    where: { code: 'student' },
    update: {},
    create: { code: 'student', name: { ru: 'Ученик', kg: 'Окуучу', en: 'Student' }, isSystem: true },
  })
  const existing = await tx.userRole.findFirst({ where: { userId, roleId: role.id }, select: { id: true } })
  if (!existing) await tx.userRole.create({ data: { userId, roleId: role.id } })
}
