import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText, timeToDate, dateToTime, todayDate } from '@/lib/content'

export const dynamic = 'force-dynamic'
/**
 * Недельное расписание класса (ScheduleTemplate).
 * GET ?classId=  → уроки класса по дням недели (1 = Пн … 7 = Вс)
 */
export async function GET(req: NextRequest) {
  try {
    const classId = req.nextUrl.searchParams.get('classId')
    if (!classId) return NextResponse.json({ success: true, lessons: [] })

    const today = todayDate()
    const rows = await prisma.scheduleTemplate.findMany({
      where: {
        classSubject: { classId },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: today } }],
      },
      include: {
        classSubject: {
          include: {
            subject: { select: { id: true, name: true, code: true } },
            teacher: { select: { id: true, firstName: true, lastName: true } },
          },
        },
        bellSchedule: true,
        room: { select: { name: true } },
      },
    })

    const lessons = rows
      .map((r) => ({
        id: r.id,
        dayOfWeek: r.dayOfWeek,
        startTime: dateToTime(r.bellSchedule.startTime),
        endTime: dateToTime(r.bellSchedule.endTime),
        subject: { id: r.classSubject.subject.id, code: r.classSubject.subject.code, name: pickText(r.classSubject.subject.name) },
        teacher: { id: r.classSubject.teacher.id, name: `${r.classSubject.teacher.lastName} ${r.classSubject.teacher.firstName}` },
        room: r.room?.name ?? '',
      }))
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime))

    return NextResponse.json({ success: true, lessons })
  } catch (err) {
    console.error('[admin/schedule GET]', err)
    return NextResponse.json({ success: false, lessons: [] }, { status: 500 })
  }
}

/** POST { classId, dayOfWeek, startTime, endTime, subjectId, teacherId, room? } */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const classId = String(body.classId ?? '')
    const subjectId = String(body.subjectId ?? '')
    const teacherId = String(body.teacherId ?? '')
    const dayOfWeek = Number(body.dayOfWeek)
    const start = timeToDate(String(body.startTime ?? ''))
    const end = timeToDate(String(body.endTime ?? ''))
    const roomName = typeof body.room === 'string' ? body.room.trim().slice(0, 32) : ''

    if (!classId || !subjectId || !teacherId || !(dayOfWeek >= 1 && dayOfWeek <= 7)) {
      return NextResponse.json({ success: false, message: 'Выберите класс, день, предмет и учителя' }, { status: 400 })
    }
    if (!start || !end || end <= start) {
      return NextResponse.json({ success: false, message: 'Неверное время урока' }, { status: 400 })
    }

    const cls = await prisma.class.findUnique({ where: { id: classId }, select: { academicYearId: true } })
    if (!cls) return NextResponse.json({ success: false, message: 'Класс не найден' }, { status: 404 })

    const id = await prisma.$transaction(async (tx) => {
      // Предмет класса (один учитель на предмет в классе)
      let cs = await tx.classSubject.findFirst({ where: { classId, subjectId } })
      if (!cs) {
        cs = await tx.classSubject.create({ data: { classId, subjectId, teacherId } })
      } else if (cs.teacherId !== teacherId) {
        cs = await tx.classSubject.update({ where: { id: cs.id }, data: { teacherId } })
      }

      // Звонок (слот времени) учебного года
      let bell = await tx.bellSchedule.findFirst({
        where: { academicYearId: cls.academicYearId, startTime: start, endTime: end },
      })
      if (!bell) {
        const n = await tx.bellSchedule.count({ where: { academicYearId: cls.academicYearId } })
        bell = await tx.bellSchedule.create({
          data: {
            academicYearId: cls.academicYearId,
            name: `${dateToTime(start)}–${dateToTime(end)}`,
            slotNumber: n + 1, slotType: 'lesson', startTime: start, endTime: end,
          },
        })
      }

      const room = roomName
        ? await tx.room.upsert({ where: { code: roomName }, update: {}, create: { code: roomName, name: roomName } })
        : null

      const tpl = await tx.scheduleTemplate.create({
        data: {
          classSubjectId: cs.id, bellScheduleId: bell.id, roomId: room?.id ?? null,
          dayOfWeek, effectiveFrom: todayDate(),
        },
      })
      return tpl.id
    })

    return NextResponse.json({ success: true, id })
  } catch (err) {
    console.error('[admin/schedule POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при сохранении' }, { status: 500 })
  }
}

/** DELETE ?id= */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    await prisma.scheduleTemplate.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/schedule DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
