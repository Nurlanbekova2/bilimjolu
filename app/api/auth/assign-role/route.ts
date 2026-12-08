import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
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

    if (existingUserRole) {
      return NextResponse.json({
        success: true,
        message: 'Роль уже назначена',
      })
    }

    // Assign role
    await prisma.userRole.create({
      data: {
        userId,
        roleId: existingRole.id,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Роль успешно назначена',
    })
  } catch (error) {
    console.error('[assign-role] Error:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
