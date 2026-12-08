import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  try {
    const { studentId, xpAmount, reason } = await req.json()

    if (!studentId || isNaN(xpAmount) || !reason) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get student
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { notes: true }
    })

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      )
    }

    // Parse existing notes
    let notes: any = {}
    try {
      notes = JSON.parse(student.notes || '{}')
    } catch {}

    // Update XP
    const currentXP = notes.xp || 0
    const newXP = Math.max(0, currentXP + xpAmount) // Не может быть меньше 0
    notes.xp = newXP

    // Log XP history
    if (!notes.xpHistory) {
      notes.xpHistory = []
    }

    notes.xpHistory.push({
      date: new Date().toISOString(),
      amount: xpAmount,
      reason,
      from: 'admin',
      previousXP: currentXP,
      newXP
    })

    // Keep only last 50 history entries
    if (notes.xpHistory.length > 50) {
      notes.xpHistory = notes.xpHistory.slice(-50)
    }

    // Update student
    await prisma.student.update({
      where: { id: studentId },
      data: { notes: JSON.stringify(notes) }
    })

    return NextResponse.json({ 
      success: true,
      xp: newXP
    })
  } catch (err) {
    console.error('[admin/update-xp POST]', err)
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}
