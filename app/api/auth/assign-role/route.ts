import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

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

    if (!role || !['guest', 'student', 'teacher'].includes(role)) {
      return NextResponse.json(
        { success: false, message: 'Неверная роль' },
        { status: 400 }
      )
    }

    const userId = session.user.id

    // Roles are granted only after the matching school profile exists. A role
    // selection in the browser must never grant administrative permissions.
    if (role === 'student') {
      const profile = await prisma.student.findUnique({ where: { userId }, select: { id: true, status: true } })
      if (!profile || profile.status !== 'active') return NextResponse.json({ success: false, message: 'Профиль ученика не подтверждён' }, { status: 403 })
    }
    if (role === 'teacher') {
      const profile = await prisma.employee.findUnique({ where: { userId }, select: { id: true, isTeacher: true, status: true } })
      if (!profile?.isTeacher || profile.status !== 'active') return NextResponse.json({ success: false, message: 'Профиль учителя не подтверждён администрацией' }, { status: 403 })
    }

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

    return NextResponse.json({
      success: true,
      message: 'Роль успешно назначена',
      role,
    })
  } catch (error) {
    console.error('[assign-role] Error:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка сервера' },
      { status: 500 }
    )
  }
}
