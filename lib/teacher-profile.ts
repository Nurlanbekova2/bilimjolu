import { prisma } from '@/lib/prisma'
import { ownsEmail } from '@/lib/verified-email'

/** Link a uniquely matching teacher application to the signed-in account by email. */
export async function getLinkedTeacher(userId: string, email?: string | null) {
  let employee = await prisma.employee.findUnique({
    where: { userId },
    select: { id: true, isTeacher: true, status: true },
  })

  if (!employee && email && await ownsEmail(userId)) {
    const normalizedEmail = email.trim().toLowerCase()
    const matches = await prisma.employee.findMany({
      where: {
        isTeacher: true,
        status: { in: ['active', 'pending'] },
        address: { contains: `"email":${JSON.stringify(normalizedEmail)}` },
      },
      take: 2,
      select: { id: true, userId: true, isTeacher: true, status: true },
    })

    // Do not guess when duplicate applications exist or another account owns it.
    if (matches.length === 1 && (!matches[0].userId || matches[0].userId === userId)) {
      try {
        employee = await prisma.$transaction(async (tx) => {
          const linked = await tx.employee.updateMany({
            where: { id: matches[0].id, OR: [{ userId: null }, { userId }] },
            data: { userId },
          })
          if (linked.count !== 1) return null

          if (matches[0].status === 'active') await ensureTeacherRole(tx, userId)

          return { id: matches[0].id, isTeacher: true, status: matches[0].status }
        })
      } catch (error) {
        // If another request linked this account at the same time, use that link.
        console.error('[teacher-profile] Could not link approved profile:', error)
        employee = await prisma.employee.findUnique({
          where: { userId },
          select: { id: true, isTeacher: true, status: true },
        })
      }
    }
  }

  // An already-linked active employee may have missed the role assignment
  // during an earlier sign-in, so repair that association here as well.
  if (employee?.isTeacher && employee.status === 'active') {
    await prisma.$transaction(tx => ensureTeacherRole(tx, userId))
  }

  return employee
}

async function ensureTeacherRole(tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0], userId: string) {
  const teacherRole = await tx.role.upsert({
    where: { code: 'teacher' },
    update: {},
    create: { code: 'teacher', name: { ru: 'Учитель', kg: 'Мугалим', en: 'Teacher' }, isSystem: true },
  })
  const existingRole = await tx.userRole.findFirst({ where: { userId, roleId: teacherRole.id }, select: { id: true } })
  if (!existingRole) await tx.userRole.create({ data: { userId, roleId: teacherRole.id } })
}
