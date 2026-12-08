import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { todayDate } from '@/lib/content'

export const dynamic = 'force-dynamic'
/** POST { studentId, classId | null } — прикрепить ученика к классу (или открепить) */
export async function POST(req: NextRequest) {
  try {
    const { studentId, classId } = await req.json() as { studentId?: string; classId?: string | null }
    if (!studentId) return NextResponse.json({ success: false, message: 'Ученик не указан' }, { status: 400 })

    const today = todayDate()
    await prisma.$transaction(async (tx) => {
      const active = await tx.classEnrollment.findFirst({ where: { studentId, status: 'active' } })
      if (active && active.classId === classId) return

      await tx.classEnrollment.updateMany({
        where: { studentId, status: 'active' },
        data: { status: 'left', leftAt: today },
      })
      if (classId) {
        const cls = await tx.class.findUnique({ where: { id: classId }, select: { academicYearId: true } })
        if (!cls) throw new Error('CLASS_NOT_FOUND')
        await tx.classEnrollment.create({
          data: { studentId, classId, academicYearId: cls.academicYearId, enrolledAt: today },
        })
      }
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof Error && err.message === 'CLASS_NOT_FOUND') {
      return NextResponse.json({ success: false, message: 'Класс не найден' }, { status: 404 })
    }
    console.error('[admin/enrollments POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при сохранении' }, { status: 500 })
  }
}
