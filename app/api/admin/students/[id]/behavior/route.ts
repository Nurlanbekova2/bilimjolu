import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const studentId = params.id
    const body = await request.json()
    const { category, title, description } = body

    if (!title) {
      return NextResponse.json(
        { success: false, message: 'Укажите заголовок' },
        { status: 400 }
      )
    }

    const behaviorNote = await prisma.behaviorNote.create({
      data: {
        studentId,
        category: category || 'neutral',
        title,
        description,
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
