import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
// TODO: Заменить на реальную функцию получения текущего пользователя из сессии
async function getCurrentUserId(): Promise<string> {
  // Временная заглушка - в реальном проекте здесь должна быть проверка JWT токена или сессии
  return 'temp-admin-user-id'
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || ''

    const notes = await prisma.behaviorNote.findMany({
      where: {
        ...(category ? { category } : {}),
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentCode: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const formattedNotes = notes.map(note => ({
      id: note.id,
      studentId: note.studentId,
      category: note.category,
      title: note.title,
      description: note.description,
      visibleToParents: note.visibleToParents,
      createdAt: note.createdAt.toISOString(),
      student: {
        id: note.student.id,
        name: `${note.student.lastName} ${note.student.firstName}`,
        studentCode: note.student.studentCode || '',
      },
    }))

    return NextResponse.json({
      success: true,
      notes: formattedNotes,
    })
  } catch (error) {
    console.error('Error fetching behavior notes:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка получения записей' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, category, title, description, visibleToParents } = body

    if (!studentId || !category || !title) {
      return NextResponse.json(
        { success: false, message: 'Не все обязательные поля заполнены' },
        { status: 400 }
      )
    }

    // Получаем текущий учебный год
    const currentYear = await prisma.academicYear.findFirst({
      where: { isCurrent: true },
    })

    if (!currentYear) {
      return NextResponse.json(
        { success: false, message: 'Текущий учебный год не найден' },
        { status: 400 }
      )
    }

    const authorUserId = await getCurrentUserId()

    const note = await prisma.behaviorNote.create({
      data: {
        studentId,
        academicYearId: currentYear.id,
        authorUserId,
        category,
        title,
        description: description || null,
        visibleToParents: visibleToParents ?? true,
      },
    })

    return NextResponse.json({
      success: true,
      note,
    })
  } catch (error) {
    console.error('Error creating behavior note:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка создания записи' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, studentId, category, title, description, visibleToParents } = body

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID не указан' },
        { status: 400 }
      )
    }

    const note = await prisma.behaviorNote.update({
      where: { id },
      data: {
        ...(studentId && { studentId }),
        ...(category && { category }),
        ...(title && { title }),
        description: description || null,
        visibleToParents: visibleToParents ?? true,
      },
    })

    return NextResponse.json({
      success: true,
      note,
    })
  } catch (error) {
    console.error('Error updating behavior note:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка обновления записи' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID не указан' },
        { status: 400 }
      )
    }

    await prisma.behaviorNote.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting behavior note:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка удаления записи' },
      { status: 500 }
    )
  }
}
