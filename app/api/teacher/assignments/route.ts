import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { MAX_POINTS, awardPoints, currentTerm, langParam, parsePoints, requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/** GET — every assignment of the teacher with the students' submitted work. */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)

    const assignments = await prisma.assignment.findMany({
      where: { teacherId: access.employee.id },
      orderBy: [{ createdAt: 'desc' }],
      take: 200,
      include: {
        classSubject: { include: { subject: { select: { name: true } }, class: { select: { id: true, name: true } } } },
        submissions: {
          orderBy: { submittedAt: 'desc' },
          include: { student: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
    })
    const classIds = [...new Set(assignments.map(a => a.classSubject.class.id))]
    const classSizes = await prisma.classEnrollment.groupBy({
      by: ['classId'], where: { classId: { in: classIds }, status: 'active' }, _count: { _all: true },
    })
    const sizeOf = new Map(classSizes.map(c => [c.classId, c._count._all]))

    return NextResponse.json({
      success: true,
      assignments: assignments.map(a => ({
        id: a.id,
        title: a.title,
        description: a.description,
        dueAt: a.dueAt?.toISOString() ?? null,
        createdAt: a.createdAt.toISOString(),
        isPublished: a.isPublished,
        classSubjectId: a.classSubjectId,
        className: a.classSubject.class.name,
        subject: pickText(a.classSubject.subject.name, lang),
        classSize: sizeOf.get(a.classSubject.class.id) ?? 0,
        submissions: a.submissions
          .filter(s => s.status !== 'draft')
          .map(s => ({
            id: s.id,
            studentName: `${s.student.lastName} ${s.student.firstName}`,
            answerText: s.answerText,
            submittedAt: s.submittedAt.toISOString(),
            isLate: s.isLate || (a.dueAt ? s.submittedAt > a.dueAt : false),
            status: s.status,
            teacherComment: s.teacherComment,
            reviewedAt: s.reviewedAt?.toISOString() ?? null,
          })),
      })),
    })
  } catch (error) {
    console.error('[teacher/assignments GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить задания' }, { status: 500 })
  }
}

/**
 * PATCH — review a submission: { submissionId, teacherComment, status: 'reviewed' | 'returned', grade?, points? }.
 * A grade goes to the journal as homework; points add XP. Both only once, when the work is accepted.
 */
export async function PATCH(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    let body: Record<string, unknown>
    try { body = await request.json() as Record<string, unknown> } catch {
      return NextResponse.json({ success: false, message: 'Некорректные данные' }, { status: 400 })
    }
    const submissionId = typeof body.submissionId === 'string' ? body.submissionId : ''
    const status = body.status === 'returned' ? 'returned' : 'reviewed'
    const teacherComment = typeof body.teacherComment === 'string' ? body.teacherComment.trim().slice(0, 2000) : ''
    if (!submissionId) return NextResponse.json({ success: false, message: 'Не выбрана работа' }, { status: 400 })

    const given = (value: unknown) => value !== undefined && value !== null && value !== ''
    const grade = given(body.grade) ? Number(body.grade) : null
    const points = given(body.points) ? parsePoints(body.points) : null
    if (grade !== null && (!Number.isInteger(grade) || grade < 1 || grade > 5)) return NextResponse.json({ success: false, message: 'Оценка должна быть от 1 до 5' }, { status: 400 })
    if (given(body.points) && points === null) return NextResponse.json({ success: false, message: `Баллы — от 1 до ${MAX_POINTS}` }, { status: 400 })
    if ((grade || points) && status !== 'reviewed') return NextResponse.json({ success: false, message: 'Оценка и баллы ставятся только за принятую работу' }, { status: 400 })

    const submission = await prisma.submission.findFirst({
      where: { id: submissionId, assignment: { teacherId: access.employee.id } },
      select: { studentId: true, assignment: { select: { title: true, classSubjectId: true, classSubject: { select: { class: { select: { academicYearId: true } } } } } } },
    })
    if (!submission) return NextResponse.json({ success: false, message: 'Работа не найдена' }, { status: 404 })
    const { title, classSubjectId, classSubject } = submission.assignment
    const academicYearId = classSubject.class.academicYearId
    const term = grade ? await currentTerm(academicYearId) : null
    if (grade && !term) return NextResponse.json({ success: false, message: 'Администратор ещё не создал четверть — оценку поставить нельзя' }, { status: 400 })

    const done = await prisma.$transaction(async tx => {
      const updated = await tx.submission.updateMany({
        where: { id: submissionId, ...(grade || points ? { status: { not: 'reviewed' } } : {}) },
        data: { status, teacherComment: teacherComment || null, reviewedBy: access.userId, reviewedAt: new Date() },
      })
      if (updated.count !== 1) return false
      if (grade && term) await tx.grade.create({ data: {
        studentId: submission.studentId, classSubjectId, academicTermId: term.id, gradeType: 'homework',
        valueDisplay: String(grade), numericValue: grade, gradedBy: access.userId, comment: title,
      } })
      if (points) await awardPoints(tx, { studentId: submission.studentId, academicYearId, authorUserId: access.userId, amount: points, reason: title })
      return true
    })
    if (!done) return NextResponse.json({ success: false, message: 'Эта работа уже принята. Изменить оценку можно в журнале.' }, { status: 409 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/assignments PATCH]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить проверку' }, { status: 500 })
  }
}

/** DELETE ?id=… — remove the teacher's own assignment. */
export async function DELETE(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const id = new URL(request.url).searchParams.get('id') ?? ''
    if (!id) return NextResponse.json({ success: false, message: 'Не указано задание' }, { status: 400 })
    const removed = await prisma.assignment.deleteMany({ where: { id, teacherId: access.employee.id } })
    if (removed.count !== 1) return NextResponse.json({ success: false, message: 'Задание не найдено' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/assignments DELETE]', error)
    return NextResponse.json({ success: false, message: 'Не удалось удалить задание' }, { status: 500 })
  }
}
