import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const studentId = id
    const body = await request.json()
    const { badgeId, note } = body

    if (!badgeId) {
      return NextResponse.json(
        { success: false, message: 'Укажите значок' },
        { status: 400 }
      )
    }

    // Проверяем, не выдан ли уже этот значок
    const existing = await prisma.studentBadge.findFirst({
      where: {
        studentId,
        badgeId,
      },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Этот значок уже выдан ученику' },
        { status: 400 }
      )
    }

    // Выдаем значок
    const studentBadge = await prisma.studentBadge.create({
      data: {
        studentId,
        badgeId,
        note,
        awardedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Значок выдан',
      badge: studentBadge,
    })
  } catch (error) {
    console.error('Error awarding badge:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка выдачи значка' },
      { status: 500 }
    )
  }
}
