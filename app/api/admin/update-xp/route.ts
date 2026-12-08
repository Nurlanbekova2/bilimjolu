import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

/**
 * @deprecated Используйте /api/admin/students/[id]/xp вместо этого
 * Оставлено для обратной совместимости
 */
export async function POST(req: NextRequest) {
  try {
    const { studentId, xpAmount, reason } = await req.json()

    if (!studentId || isNaN(xpAmount) || !reason) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      )
    }

    const amountNum = parseInt(xpAmount)

    // Get student
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true, experiencePoints: true }
    })

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      )
    }

    // Update XP in experiencePoints field
    const currentXP = student.experiencePoints
    const newXP = Math.max(0, currentXP + amountNum) // Не может быть меньше 0

    // Update student
    await prisma.student.update({
      where: { id: studentId },
      data: { experiencePoints: newXP }
    })

    return NextResponse.json({ 
      success: true,
      xp: newXP,
      level: Math.floor(newXP / 100) + 1,
      change: amountNum,
    })
  } catch (err) {
    console.error('[admin/update-xp POST]', err)
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}
