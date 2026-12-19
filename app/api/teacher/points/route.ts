import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { MAX_POINTS, awardPoints, parsePoints, requireActiveTeacher, teacherStudentEnrollment } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/** POST { studentId, amount, reason } — extra points for activity, effort or completed work. */
export async function POST(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const studentId = typeof body?.studentId === 'string' ? body.studentId : ''
    const amount = parsePoints(body?.amount)
    const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 300) : ''
    if (!studentId || !amount || !reason) {
      return NextResponse.json({ success: false, message: `Укажите ученика, причину и баллы от 1 до ${MAX_POINTS}` }, { status: 400 })
    }
    const enrollment = await teacherStudentEnrollment(access.employee.id, studentId)
    if (!enrollment) return NextResponse.json({ success: false, message: 'Это не ваш ученик' }, { status: 403 })

    const xp = await prisma.$transaction(tx => awardPoints(tx, {
      studentId, academicYearId: enrollment.academicYearId, authorUserId: access.userId, amount, reason,
    }))
    return NextResponse.json({ success: true, xp })
  } catch (error) {
    console.error('[teacher/points POST]', error)
    return NextResponse.json({ success: false, message: 'Не удалось начислить баллы' }, { status: 500 })
  }
}
