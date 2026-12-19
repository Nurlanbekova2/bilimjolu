import { prisma } from '@/lib/prisma'

/**
 * Password accounts never prove that they own their email address, so a school
 * profile may only be matched by email for accounts that signed in with Google.
 */
export async function ownsEmail(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } })
  return !!user && !user.passwordHash
}

/** Is this address used by a teacher or student profile? */
export async function isSchoolEmail(email: string) {
  const [employee, student] = await Promise.all([
    prisma.employee.findFirst({ where: { address: { contains: `"email":${JSON.stringify(email)}` } }, select: { id: true } }),
    prisma.student.findFirst({ where: { notes: { contains: `"studentEmail":${JSON.stringify(email)}` } }, select: { id: true } }),
  ])
  return !!(employee || student)
}

/**
 * Called when the real owner signs in with Google. If somebody registered the
 * same address with a password and it is not linked to a school profile yet,
 * that unverified account loses the address and stays an ordinary guest.
 */
export async function releaseUnverifiedEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, employee: { select: { id: true } }, student: { select: { id: true } } },
  })
  if (!user?.passwordHash || user.employee || user.student || !await isSchoolEmail(email)) return
  await prisma.user.update({ where: { id: user.id }, data: { email: null } })
}
