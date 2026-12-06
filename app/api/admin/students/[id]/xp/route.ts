import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const studentId = params.id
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

    // Получаем текущие XP ученика
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { xp: true, level: true }
    })

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Ученик не найден' },
        { status: 404 }
      )
    }

    const currentXP = student.xp || 0
    const newXP = Math.max(0, currentXP + amountNum) // XP не может быть отрицательным

    // Вычисляем новый уровень (каждые 100 XP = 1 уровень)
    const newLevel = Math.floor(newXP / 100) + 1

    // Обновляем XP и уровень
    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: {
        xp: newXP,
        level: newLevel,
      }
    })

    // Создаем запись в истории XP (если есть такая таблица)
    // await prisma.xpHistory.create({
    //   data: {
    //     studentId,
    //     amount: amountNum,
    //     reason,
    //     previousXP: currentXP,
    //     newXP,
    //   }
    // })

    return NextResponse.json({
      success: true,
      message: `XP ${amountNum > 0 ? 'добавлено' : 'снято'}`,
      xp: updatedStudent.xp,
      level: updatedStudent.level,
    })
  } catch (error) {
    console.error('Error updating XP:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка обновления XP' },
      { status: 500 }
    )
  }
}
