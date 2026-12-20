import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { GRADE_TYPES, pickText, schoolToday } from '@/lib/content'
import { langParam, requireActiveTeacher } from '@/lib/teacher-access'

import { createTeacherLesson } from '@/lib/lesson-create'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)

    const classSubjects = await prisma.classSubject.findMany({
      where: { teacherId: access.employee.id },
      include: {
        class: { select: { id: true, name: true, academicYearId: true } },
        subject: { select: { id: true, name: true } },
      },
      orderBy: [{ class: { name: 'asc' } }, { subject: { code: 'asc' } }],
    })
    const classIds = [...new Set(classSubjects.map(item => item.classId))]
    const subjectIds = classSubjects.map(item => item.id)
    const [enrollments, terms, grades, absences] = await Promise.all([
      prisma.classEnrollment.findMany({
        where: { classId: { in: classIds }, status: 'active' },
        select: { classId: true, student: { select: { id: true, firstName: true, lastName: true, studentCode: true } } },
        orderBy: [{ student: { lastName: 'asc' } }, { student: { firstName: 'asc' } }],
      }),
      prisma.academicTerm.findMany({
        where: { academicYearId: { in: [...new Set(classSubjects.map(item => item.class.academicYearId))] } },
        select: { id: true, name: true, academicYearId: true, startDate: true, endDate: true },
        orderBy: [{ orderIndex: 'asc' }],
      }),
      prisma.grade.findMany({
        where: { classSubjectId: { in: subjectIds } },
        select: { id: true, studentId: true, classSubjectId: true, academicTermId: true, valueDisplay: true, gradeType: true, comment: true, gradedAt: true },
        orderBy: { gradedAt: 'desc' }, take: 2000,
      }),
      prisma.attendance.findMany({
        where: { status: 'absent', lesson: { classSubjectId: { in: subjectIds }, lessonDate: schoolToday() } },
        select: { studentId: true, lesson: { select: { classSubjectId: true } } },
      }),
    ])

    // Default to the term that contains today, so the journal opens on the current quarter.
    const now = Date.now()
    const currentTermId = terms.find(t => t.startDate.getTime() <= now && now <= t.endDate.getTime() + 86_400_000)?.id ?? null

    return NextResponse.json({
      success: true,
      currentTermId,
      classSubjects: classSubjects.map(item => ({
        id: item.id, classId: item.classId, className: item.class.name, academicYearId: item.class.academicYearId,
        subjectId: item.subjectId, subjectName: pickText(item.subject.name, lang),
      })),
      students: enrollments.map(item => ({ classId: item.classId, id: item.student.id, name: `${item.student.lastName} ${item.student.firstName}`, code: item.student.studentCode ?? '' })),
      absentToday: [...new Set(absences.map(a => `${a.lesson.classSubjectId}:${a.studentId}`))],
      terms: terms.map(t => ({ id: t.id, name: t.name, academicYearId: t.academicYearId })),
      grades: grades.map(item => ({ ...item, gradedAt: item.gradedAt.toISOString() })),
    })
  } catch (error) {
    console.error('[teacher/grades GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить оценки' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    let body: Record<string, unknown>
    try { body = await request.json() as Record<string, unknown> } catch {
      return NextResponse.json({ success: false, message: 'Некорректные данные' }, { status: 400 })
    }
    const classSubjectId = typeof body.classSubjectId === 'string' ? body.classSubjectId : ''
    const studentId = typeof body.studentId === 'string' ? body.studentId : ''
    const termId = typeof body.termId === 'string' ? body.termId : ''
    const value = typeof body.value === 'string' || typeof body.value === 'number' ? String(body.value).trim() : ''
    const gradeType = typeof body.gradeType === 'string' && (GRADE_TYPES as readonly string[]).includes(body.gradeType) ? body.gradeType : 'current'
    if (!classSubjectId || !studentId || !termId || !value || value.length > 32) {
      return NextResponse.json({ success: false, message: 'Выберите класс, ученика, четверть и оценку' }, { status: 400 })
    }

    const classSubject = await prisma.classSubject.findFirst({ where: { id: classSubjectId, teacherId: access.employee.id }, select: { id: true, classId: true, class: { select: { academicYearId: true } } } })
    if (!classSubject) return NextResponse.json({ success: false, message: 'Этот класс или предмет вам не назначен' }, { status: 403 })
    const [enrollment, term] = await Promise.all([
      prisma.classEnrollment.findFirst({ where: { classId: classSubject.classId, studentId, status: 'active' }, select: { id: true } }),
      prisma.academicTerm.findFirst({ where: { id: termId, academicYearId: classSubject.class.academicYearId }, select: { id: true } }),
    ])
    if (!enrollment || !term) return NextResponse.json({ success: false, message: 'Ученик или четверть не относятся к выбранному классу' }, { status: 400 })

    const numeric = Number(value.replace(',', '.'))
    if (!Number.isInteger(numeric) || numeric < 1 || numeric > 5) return NextResponse.json({ success: false, message: 'Оценка должна быть целым числом от 1 до 5' }, { status: 400 })
    // A quarter and a year grade exist once per subject: giving another one replaces the old.
    const once = gradeType === 'term' ? { academicTermId: termId } : gradeType === 'year' ? { academicTerm: { academicYearId: classSubject.class.academicYearId } } : null
    const create = prisma.grade.create({ data: {
      studentId, classSubjectId, academicTermId: termId, gradeType,
      valueDisplay: String(numeric), numericValue: numeric,
      gradedBy: access.userId,
      comment: typeof body.comment === 'string' ? body.comment.trim().slice(0, 500) || null : null,
    }, select: { id: true, studentId: true, classSubjectId: true, academicTermId: true, valueDisplay: true, gradeType: true, comment: true, gradedAt: true } })
    const grade = once
      ? (await prisma.$transaction([prisma.grade.deleteMany({ where: { studentId, classSubjectId, gradeType, ...once } }), create]))[1]
      : await create
    return NextResponse.json({ success: true, id: grade.id, grade: { ...grade, gradedAt: grade.gradedAt.toISOString() } })
  } catch (error) {
    console.error('[teacher/grades POST]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить оценку' }, { status: 500 })
  }
}

/** PUT { classSubjectId, studentId, absent } — НБ for today's lesson, straight from the journal. */
export async function PUT(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const classSubjectId = typeof body?.classSubjectId === 'string' ? body.classSubjectId : ''
    const studentId = typeof body?.studentId === 'string' ? body.studentId : ''
    if (!classSubjectId || !studentId || typeof body?.absent !== 'boolean') return NextResponse.json({ success: false, message: 'Выберите ученика' }, { status: 400 })
    const own = await prisma.classSubject.findFirst({ where: { id: classSubjectId, teacherId: access.employee.id }, select: { classId: true } })
    if (!own) return NextResponse.json({ success: false, message: 'Этот класс или предмет вам не назначен' }, { status: 403 })
    if (!await prisma.classEnrollment.findFirst({ where: { classId: own.classId, studentId, status: 'active' }, select: { id: true } })) {
      return NextResponse.json({ success: false, message: 'Ученик не из этого класса' }, { status: 400 })
    }

    const lessonDate = schoolToday()
    if (!body.absent) {
      await prisma.attendance.updateMany({ where: { studentId, status: 'absent', lesson: { classSubjectId, lessonDate } }, data: { status: 'present', markedBy: access.userId } })
      return NextResponse.json({ success: true })
    }
    const lesson = await prisma.lesson.findFirst({ where: { classSubjectId, lessonDate }, orderBy: { startTime: 'desc' }, select: { id: true } })
      ?? await createTeacherLesson({ teacherId: access.employee.id, classSubjectId, lessonDate, topic: null })
    await prisma.attendance.upsert({
      where: { lessonId_studentId: { lessonId: lesson.id, studentId } },
      update: { status: 'absent', markedBy: access.userId },
      create: { lessonId: lesson.id, studentId, status: 'absent', markedBy: access.userId },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/grades PUT]', error)
    return NextResponse.json({ success: false, message: 'Не удалось отметить НБ' }, { status: 500 })
  }
}

/** DELETE /api/teacher/grades?id=… — remove a mistaken grade in one of the teacher's own subjects. */
export async function DELETE(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const id = new URL(request.url).searchParams.get('id') ?? ''
    if (!id) return NextResponse.json({ success: false, message: 'Не указана оценка' }, { status: 400 })
    const removed = await prisma.grade.deleteMany({ where: { id, classSubject: { teacherId: access.employee.id } } })
    if (removed.count !== 1) return NextResponse.json({ success: false, message: 'Оценка не найдена или относится не к вашему предмету' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/grades DELETE]', error)
    return NextResponse.json({ success: false, message: 'Не удалось удалить оценку' }, { status: 500 })
  }
}
