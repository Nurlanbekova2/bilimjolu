import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { SignJWT } from 'jose'

export const dynamic = 'force-dynamic'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'bilimjolu-fallback-secret'
)

const roleNames: Record<string, { ru: string; kg: string; en: string }> = {
  student: { ru: 'Ученик',    kg: 'Окуучу',    en: 'Student' },
  teacher: { ru: 'Учитель',   kg: 'Мугалим',   en: 'Teacher' },
  parent:  { ru: 'Родитель',  kg: 'Ата-эне',   en: 'Parent'  },
  guest:   { ru: 'Гость',     kg: 'Конок',     en: 'Guest'   },
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Требуется авторизация' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { role } = body

    if (!role || !roleNames[role as keyof typeof roleNames]) {
      return NextResponse.json(
        { success: false, message: 'Неверная роль' },
        { status: 400 }
      )
    }

    const userId = session.user.id

    // Check if user already has this role
    const existingRole = await prisma.role.findUnique({
      where: { code: role },
    })

    if (!existingRole) {
      return NextResponse.json(
        { success: false, message: 'Роль не найдена' },
        { status: 404 }
      )
    }

    const existingUserRole = await prisma.userRole.findFirst({
      where: {
        userId,
        roleId: existingRole.id,
      },
    })

    if (!existingUserRole) {
      // Assign role
      await prisma.userRole.create({
        data: {
          userId,
          roleId: existingRole.id,
        },
      })
    }

    const response = NextResponse.json({
      success: true,
      message: 'Роль успешно назначена',
      role,
    })

    // If role is teacher or admin, generate admin token
    if (role === 'teacher' || role === 'admin') {
      const adminToken = await new SignJWT({ userId, role, email: session.user.email })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('30d')
        .sign(SECRET)

      response.cookies.set('admin_session', adminToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      })
    }

    return response
  } catch (error) {
    console.error('[assign-role] Error:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
