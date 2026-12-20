import { prisma } from '@/lib/prisma'

/** Author shown for everything the director adds. Administrators sign in separately and have no User row of their own. */
export const ADMIN_AUTHOR_ID = 'school-administration'

/** Make sure the author row exists. It has no email or password, so nobody can sign in with it. */
export async function adminAuthorId() {
  await prisma.user.upsert({
    where: { id: ADMIN_AUTHOR_ID }, update: {},
    create: { id: ADMIN_AUTHOR_ID, name: 'Администрация школы', isActive: false },
  })
  return ADMIN_AUTHOR_ID
}
