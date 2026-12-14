import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { hasStudentRole } from '@/lib/student'

/**
 * GET /api/student/behavior
 * Возвращает записи о поведении текущего ученика (видимые родителям)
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

    // Получаем записи о поведении (только видимые родителям)
    const behaviorNotes = await prisma.behaviorNote.findMany({
      where: {
        studentId: student.id,
        visibleToParents: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 20, // Последние 20 записей
    })

    return NextResponse.json({
      success: true,
      notes: behaviorNotes.map(note => ({
        id: note.id,
        category: note.category,
        title: note.title,
        description: note.description,
        createdAt: note.createdAt,
      })),
      total: behaviorNotes.length,
    })
  } catch (err) {
    console.error('[student/behavior GET]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}
