import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { hasStudentRole } from '@/lib/student'

/**
 * GET /api/student/achievements
 * Возвращает достижения (бейджи) текущего ученика
 */
export async function GET() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }
  if (!await hasStudentRole(session.user.id)) return NextResponse.json({ success: false, message: 'Доступ только для ученика' }, { status: 403 })

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })

    if (!student) {
      return NextResponse.json({ 
        success: false, 
        message: 'Профиль ученика не найден' 
      }, { status: 404 })
    }

    // Получаем достижения ученика
    const studentBadges = await prisma.studentBadge.findMany({
      where: {
        studentId: student.id,
      },
      include: {
        badge: true,
      },
      orderBy: {
        awardedAt: 'desc',
      },
    })

    return NextResponse.json({
      success: true,
      achievements: studentBadges.map(sb => ({
        id: sb.badge.id,
        name: sb.badge.name,
        description: sb.badge.description,
        icon: sb.badge.icon,
        color: sb.badge.color,
        awardedAt: sb.awardedAt,
        note: sb.note, // Changed from 'reason' to 'note' to match schema
      })),
      total: studentBadges.length,
    })
  } catch (err) {
    console.error('[student/achievements GET]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}
