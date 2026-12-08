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
    const { amount, reason } = body

    if (!amount || amount === 0) {
      return NextResponse.json(
        { success: false, message: 'Укажите количество XP' },
        { status: 400 }
      )
    }

    const amountNum = parseInt(amount)
    if (isNaN(amountNum)) {
      return NextResponse.json(
        { success: false, message: 'Неверный формат XP' },
        { status: 400 }
      )
    }

    // Получаем текущие данные ученика
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true, experiencePoints: true, firstName: true, lastName: true }
    })

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Ученик не найден' },
        { status: 404 }
      )
    }

    // Вычисляем новый XP
    const currentXP = student.experiencePoints
    const newXP = Math.max(0, currentXP + amountNum) // XP не может быть отрицательным

    // Вычисляем новый уровень (каждые 100 XP = 1 уровень)
    const newLevel = Math.floor(newXP / 100) + 1

    // Обновляем XP в базе данных
    await prisma.student.update({
      where: { id: studentId },
      data: { experiencePoints: newXP }
    })

    return NextResponse.json({
      success: true,
      message: `XP ${amountNum > 0 ? 'добавлено' : 'снято'}: ${student.firstName} ${student.lastName}`,
      xp: newXP,
      level: newLevel,
      change: amountNum,
    })
  } catch (error) {
    console.error('Error updating XP:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка обновления XP' },
      { status: 500 }
    )
  }
}
