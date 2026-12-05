import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentStudent } from '@/lib/student'
import { dateToTime, todayDate } from '@/lib/content'

/** GET — недельное расписание класса текущего ученика */
export async function GET() {
  try {
    const me = await getCurrentStudent()
    if (me.status === 'unauthenticated') return NextResponse.json({ success: false, reason: 'unauthenticated' }, { status: 401 })
    if (me.status === 'not-student') return NextResponse.json({ success: true, reason: 'not-student', className: null, lessons: [] })
    if (!me.class) return NextResponse.json({ success: true, reason: 'no-class', className: null, lessons: [] })

    const today = todayDate()
    const rows = await prisma.scheduleTemplate.findMany({
      where: {
        classSubject: { classId: me.class.id },
        effectiveFrom: { lte: today },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: today } }],
      },
      include: {
        classSubject: {
          include: {
            subject: { select: { code: true, name: true } },
            teacher: { select: { firstName: true, lastName: true, middleName: true } },
          },
        },
        bellSchedule: { select: { startTime: true, endTime: true } },
        room: { select: { name: true } },
      },
    })

    const lessons = rows
      .map((r) => ({
        id: r.id,
        dayOfWeek: r.dayOfWeek,
        startTime: dateToTime(r.bellSchedule.startTime),
        endTime: dateToTime(r.bellSchedule.endTime),
        subject: { code: r.classSubject.subject.code, name: r.classSubject.subject.name },
        teacher: [r.classSubject.teacher.lastName, r.classSubject.teacher.firstName, r.classSubject.teacher.middleName]
          .filter(Boolean).join(' '),
        room: r.room?.name ?? '',
      }))
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime))

    return NextResponse.json({ success: true, className: me.class.name, lessons })
  } catch (err) {
    console.error('[student/schedule GET]', err)
    return NextResponse.json({ success: false, lessons: [] }, { status: 500 })
  }
}
