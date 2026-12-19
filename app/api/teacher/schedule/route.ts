import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { dateToTime, pickText, todayDate } from '@/lib/content'
import { langParam, requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/** GET — the teacher's weekly timetable (current schedule templates). */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)
    const today = todayDate()

    const slots = await prisma.scheduleTemplate.findMany({
      where: {
        classSubject: { teacherId: access.employee.id },
        effectiveFrom: { lte: today },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: today } }],
      },
      include: {
        bellSchedule: { select: { slotNumber: true, startTime: true, endTime: true } },
        room: { select: { name: true, code: true } },
        classSubject: { include: { class: { select: { name: true } }, subject: { select: { name: true } } } },
      },
      orderBy: [{ dayOfWeek: 'asc' }, { bellSchedule: { startTime: 'asc' } }],
    })

    return NextResponse.json({
      success: true,
      lessons: slots.map(s => ({
        id: s.id,
        dayOfWeek: s.dayOfWeek,
        slotNumber: s.bellSchedule.slotNumber,
        startTime: dateToTime(s.bellSchedule.startTime),
        endTime: dateToTime(s.bellSchedule.endTime),
        className: s.classSubject.class.name,
        subject: pickText(s.classSubject.subject.name, lang),
        room: s.room ? (s.room.name || s.room.code) : null,
      })),
    })
  } catch (error) {
    console.error('[teacher/schedule GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить расписание' }, { status: 500 })
  }
}
