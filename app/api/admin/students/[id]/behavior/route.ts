import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const studentId = id
    const body = await request.json()
    const { category, title, description } = body

    if (!title) {
      return NextResponse.json(
        { success: false, message: 'Укажите заголовок' },
        { status: 400 }
      )
    }

    // Получаем первый активный учебный год для связи
    const academicYear = await prisma.academicYear.findFirst({
      where: { status: 'active' },
      orderBy: { startDate: 'desc' },
    })

    if (!academicYear) {
      return NextResponse.json(
        { success: false, message: 'Не найден активный учебный год' },
        { status: 400 }
      )
    }

    // Получаем ID администратора из заголовка или используем системное значение
    const adminId = request.headers.get('x-user-id') || 'SYSTEM'

    const behaviorNote = await prisma.behaviorNote.create({
      data: {
        studentId,
        academicYearId: academicYear.id,
        authorUserId: adminId,
        category: category || 'neutral',
        title,
        description: description || '',
        visibleToParents: true,
        createdAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Заметка добавлена',
      note: behaviorNote,
    })
  } catch (error) {
    console.error('Error adding behavior note:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка добавления заметки' },
      { status: 500 }
    )
  }
}
