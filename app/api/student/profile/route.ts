import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/student/profile
 * Returns the current user's student record (grade, studentCode, name).
 * Requires a valid NextAuth session.
 */
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        middleName: true,
        studentCode: true,
        notes: true,
      },
    })

    if (!student) {
      return NextResponse.json({ success: false, message: 'Профиль ученика не найден' }, { status: 404 })
    }

    let extra: Record<string, unknown> = {}
    try { extra = JSON.parse(student.notes ?? '{}') } catch { /* ignore */ }

    return NextResponse.json({
      success: true,
      id: student.id,
      studentCode: student.studentCode ?? '',
      grade: (extra.grade as string) ?? '',
      name: `${student.firstName} ${student.lastName}${student.middleName ? ' ' + student.middleName : ''}`,
    })
  } catch (err) {
    console.error('[student/profile GET]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}
