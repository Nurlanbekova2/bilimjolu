import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { dateToTime, pickText, timeToDate, todayDate } from '@/lib/content'
import { langParam, requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'
const STATUSES = ['present', 'absent', 'late', 'excused']

/** GET — lesson topics of the teacher's subjects, with the attendance of each lesson. */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)
    const classSubjects = await prisma.classSubject.findMany({
      where: { teacherId: access.employee.id },
      include: { class: { select: { id: true, name: true } }, subject: { select: { name: true } } },
      orderBy: [{ class: { gradeLevel: 'asc' } }, { class: { name: 'asc' } }],
    })
    const [enrollments, lessons] = await Promise.all([
      prisma.classEnrollment.findMany({
        where: { classId: { in: [...new Set(classSubjects.map(c => c.classId))] }, status: 'active' },
        orderBy: [{ student: { lastName: 'asc' } }, { student: { firstName: 'asc' } }],
        select: { classId: true, student: { select: { id: true, firstName: true, lastName: true } } },
      }),
      prisma.lesson.findMany({
        where: { classSubjectId: { in: classSubjects.map(c => c.id) } },
        orderBy: [{ lessonDate: 'desc' }, { startTime: 'desc' }], take: 150,
        include: { attendance: { select: { studentId: true, status: true } } },
      }),
    ])
    return NextResponse.json({
      success: true,
      classSubjects: classSubjects.map(c => ({ id: c.id, classId: c.classId, className: c.class.name, subjectName: pickText(c.subject.name, lang) })),
      students: enrollments.map(e => ({ id: e.student.id, classId: e.classId, name: `${e.student.lastName} ${e.student.firstName}` })),
      lessons: lessons.map(l => ({
        id: l.id, classSubjectId: l.classSubjectId, date: l.lessonDate.toISOString().slice(0, 10),
        startTime: dateToTime(l.startTime), topic: l.topic ?? '', homework: l.homeworkSummary ?? '',
        attendance: Object.fromEntries(l.attendance.map(a => [a.studentId, a.status])),
      })),
    })
  } catch (error) {
    console.error('[teacher/lessons GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить уроки' }, { status: 500 })
  }
}

/** POST { classSubjectId, date, topic, homework? } — the time comes from the class timetable. */
export async function POST(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const str = (key: string) => typeof body?.[key] === 'string' ? (body[key] as string).trim() : ''
    const classSubjectId = str('classSubjectId'), topic = str('topic').slice(0, 255), homework = str('homework').slice(0, 5000)
    const lessonDate = /^\d{4}-\d{2}-\d{2}$/.test(str('date')) ? new Date(`${str('date')}T00:00:00.000Z`) : null
    if (!classSubjectId || !topic || !lessonDate || Number.isNaN(lessonDate.getTime())) {
      return NextResponse.json({ success: false, message: 'Укажите класс, дату и тему урока' }, { status: 400 })
    }
    const own = await prisma.classSubject.findFirst({ where: { id: classSubjectId, teacherId: access.employee.id }, select: { id: true } })
    if (!own) return NextResponse.json({ success: false, message: 'Этот класс или предмет вам не назначен' }, { status: 403 })

    const [slots, taken] = await Promise.all([
      prisma.scheduleTemplate.findMany({
        where: { classSubjectId, dayOfWeek: ((lessonDate.getUTCDay() + 6) % 7) + 1, OR: [{ effectiveTo: null }, { effectiveTo: { gte: todayDate() } }] },
        orderBy: { bellSchedule: { startTime: 'asc' } }, include: { bellSchedule: true },
      }),
      prisma.lesson.findMany({ where: { classSubjectId, lessonDate }, select: { scheduleTemplateId: true } }),
    ])
    const slot = slots.find(s => !taken.some(l => l.scheduleTemplateId === s.id))
    const lesson = await prisma.lesson.create({
      data: {
        classSubjectId, lessonDate, topic, homeworkSummary: homework || null, actualTeacherId: access.employee.id, status: 'completed',
        scheduleTemplateId: slot?.id ?? null, actualRoomId: slot?.roomId ?? null,
        startTime: slot?.bellSchedule.startTime ?? timeToDate('08:00')!, endTime: slot?.bellSchedule.endTime ?? timeToDate('08:45')!,
      },
      select: { id: true },
    })
    return NextResponse.json({ success: true, id: lesson.id })
  } catch (error) {
    console.error('[teacher/lessons POST]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить урок' }, { status: 500 })
  }
}

/** PUT { lessonId, marks: { [studentId]: 'present' | 'absent' | 'late' | 'excused' } } */
export async function PUT(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const body = await request.json().catch(() => null) as { lessonId?: unknown; marks?: unknown } | null
    const lessonId = typeof body?.lessonId === 'string' ? body.lessonId : ''
    const marks = body?.marks && typeof body.marks === 'object' ? Object.entries(body.marks as Record<string, unknown>) : []
    if (!lessonId || marks.length === 0 || marks.length > 100 || marks.some(([, s]) => typeof s !== 'string' || !STATUSES.includes(s))) {
      return NextResponse.json({ success: false, message: 'Некорректные отметки' }, { status: 400 })
    }
    const lesson = await prisma.lesson.findFirst({ where: { id: lessonId, classSubject: { teacherId: access.employee.id } }, select: { classSubject: { select: { classId: true } } } })
    if (!lesson) return NextResponse.json({ success: false, message: 'Урок не найден' }, { status: 404 })
    const ids = marks.map(([id]) => id)
    const enrolled = await prisma.classEnrollment.findMany({ where: { classId: lesson.classSubject.classId, status: 'active', studentId: { in: ids } }, distinct: ['studentId'], select: { studentId: true } })
    if (enrolled.length !== ids.length) return NextResponse.json({ success: false, message: 'Ученик не из этого класса' }, { status: 400 })

    await prisma.$transaction(marks.map(([studentId, status]) => prisma.attendance.upsert({
      where: { lessonId_studentId: { lessonId, studentId } },
      update: { status: status as string, markedBy: access.userId },
      create: { lessonId, studentId, status: status as string, markedBy: access.userId },
    })))
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/lessons PUT]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить посещаемость' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const id = new URL(request.url).searchParams.get('id') ?? ''
    const removed = await prisma.lesson.deleteMany({ where: { id, classSubject: { teacherId: access.employee.id } } })
    if (removed.count !== 1) return NextResponse.json({ success: false, message: 'Урок не найден' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/lessons DELETE]', error)
    return NextResponse.json({ success: false, message: 'Не удалось удалить урок' }, { status: 500 })
  }
}
