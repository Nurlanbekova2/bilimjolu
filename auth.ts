import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import { releaseUnverifiedEmail } from '@/lib/verified-email'
import bcrypt from 'bcryptjs'

// Use the inferred transaction client type to avoid Prisma import issues
type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0]

const roleNames: Record<string, { ru: string; kg: string; en: string }> = {
  student: { ru: 'Ученик',    kg: 'Окуучу',    en: 'Student' },
  teacher: { ru: 'Учитель',   kg: 'Мугалим',   en: 'Teacher' },
  parent:  { ru: 'Родитель',  kg: 'Ата-эне',   en: 'Parent'  },
  guest:   { ru: 'Гость',     kg: 'Конок',     en: 'Guest'   },
}

async function ensureRole(
  tx: TxClient,
  userId: string,
  code: keyof typeof roleNames,
) {
  const role = await tx.role.upsert({
    where: { code },
    update: {},
    create: { code, name: roleNames[code], isSystem: true },
  })
  const existing = await tx.userRole.findFirst({
    where: { userId, roleId: role.id },
    select: { id: true },
  })
  if (!existing) {
    await tx.userRole.create({ data: { userId, roleId: role.id } })
  }
}

async function linkMatchedProfile(
  tx: TxClient,
  userId: string,
  code: keyof typeof roleNames,
  profiles: Array<{ id: string; userId: string | null }>,
  updateProfile: (id: string, uid: string) => Promise<unknown>,
) {
  if (profiles.length !== 1) return // skip if ambiguous or none
  const profile = profiles[0]
  if (profile.userId && profile.userId !== userId) return // already linked to someone else
  if (!profile.userId) await updateProfile(profile.id, userId)
  await ensureRole(tx, userId, code)
}

async function linkMatchingProfiles(
  tx: TxClient,
  userId: string,
  email: string,
) {
  const studentNeedle = `"studentEmail":${JSON.stringify(email)}`
  const teacherNeedle = `"email":${JSON.stringify(email)}`

  const [students, employees] = await Promise.all([
    tx.student.findMany({
      where: { notes: { contains: studentNeedle }, status: 'active' },
      take: 2,
      select: { id: true, userId: true },
    }),
    tx.employee.findMany({
      where: { address: { contains: teacherNeedle }, isTeacher: true, status: 'active' },
      take: 2,
      select: { id: true, userId: true },
    }),
  ])

  await linkMatchedProfile(tx, userId, 'student', students, (id, uid) =>
    tx.student.update({ where: { id }, data: { userId: uid } }),
  )
  await linkMatchedProfile(tx, userId, 'teacher', employees, (id, uid) =>
    tx.employee.update({ where: { id }, data: { userId: uid } }),
  )
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      name: 'Email and Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log('[auth] Missing credentials')
          return null
        }

        const email = (credentials.email as string).toLowerCase().trim()
        const password = credentials.password as string

        console.log('[auth] Attempting login for:', email)

        try {
          const user = await prisma.user.findUnique({
            where: { email },
            select: {
              id: true,
              email: true,
              name: true,
              passwordHash: true,
              isActive: true,
            },
          })

          console.log('[auth] User found:', !!user)
          console.log('[auth] User has password:', !!user?.passwordHash)
          console.log('[auth] User is active:', user?.isActive)

          if (!user || !user.passwordHash) {
            console.log('[auth] No user or no password hash')
            return null
          }

          if (!user.isActive) {
            console.log('[auth] User is not active')
            return null
          }

          const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
          console.log('[auth] Password valid:', isPasswordValid)

          if (!isPasswordValid) {
            console.log('[auth] Invalid password')
            return null
          }

          console.log('[auth] Login successful for:', user.email)
          return {
            id: user.id,
            email: user.email,
            name: user.name,
          }
        } catch (error) {
          console.error('[auth] Credentials error:', error)
          return null
        }
      },
    }),
  ],
  pages: {
    signIn: '/auth/login',
  },
  session: {
    strategy: 'jwt',
    // Session lasts a year and is extended on every visit (SessionProvider
    // refreshes it), so returning users — daily or monthly — stay signed in.
    maxAge: 365 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false

      // Handle credentials provider
      if (account?.provider === 'credentials') {
        // User already authenticated in authorize function
        return true
      }

      // Handle Google provider
      if (account?.provider !== 'google') return false
      
      const email = user.email.trim().toLowerCase()

      try {
        await releaseUnverifiedEmail(email)

        // Always upsert the user — never block sign-in
        const localUser = await prisma.user.upsert({
          where: { email },
          update: {},
          create: { email, locale: 'ru', isActive: true },
          select: { id: true, isActive: true },
        })

        // If admin explicitly deactivated this account, block
        if (!localUser.isActive) {
          console.warn(`[auth] Blocked inactive user: ${email}`)
          return false
        }

        // Try to link profiles — but never fail sign-in if this errors
        try {
          await prisma.$transaction(async (tx: TxClient) => {
            await linkMatchingProfiles(tx, localUser.id, email)
            // If user has no roles at all after linking, assign guest
            const roleCount = await tx.userRole.count({ where: { userId: localUser.id } })
            if (roleCount === 0) {
              await ensureRole(tx, localUser.id, 'guest')
            }
          })
        } catch (linkErr) {
          console.error('[auth] Profile linking failed (non-fatal):', linkErr)
        }

        return true
      } catch (error) {
        console.error('[auth] Sign-in error:', error)
        // Allow sign-in anyway — user can still be created next time
        return true
      }
    },

    async jwt({ token, user }) {
      // On first sign-in, store our internal user id in the token
      if (user?.email) {
        try {
          const localUser = await prisma.user.findUnique({
            where: { email: user.email.trim().toLowerCase() },
            select: { id: true },
          })
          if (localUser) token.sub = localUser.id
        } catch {
          // non-fatal
        }
      }
      return token
    },

    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
      }
      return session
    },
  },
})
