import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function dateAtTime(date: string, time: string) {
  return new Date(`${date}T${time}:00.000Z`)
}

async function resolveTeacherClassSubject(
  employee: { id: string; positionTitle: string | null },
  classSubjectId: string,
  className: string,
) {
  if (classSubjectId) {
    const existing = await prisma.classSubject.findFirst({
      where: { id: classSubjectId, teacherId: employee.id },
      select: { id: true },
    })
    return existing?.id ?? null
  }

  if (!className) return null

  let academicYear = await prisma.academicYear.findFirst({
    where: { isCurrent: true },
    select: { id: true },
  })
  if (!academicYear) {
    academicYear = await prisma.academicYear.create({
      data: {
        name: '2026-2027',
        startDate: new Date('2026-09-01T00:00:00.000Z'),
        endDate: new Date('2027-05-31T00:00:00.000Z'),
        isCurrent: true,
        status: 'active',
      },
      select: { id: true },
    })
  }

  const subjectTitle = employee.positionTitle || 'Преподавание'
  const subjectCode = `teacher-${employee.id.slice(0, 8)}`
  let subject = await prisma.subject.findUnique({ where: { code: subjectCode }, select: { id: true } })
  if (!subject) {
    subject = await prisma.subject.create({
      data: { code: subjectCode, name: { ru: subjectTitle, kg: subjectTitle, en: subjectTitle }, isActive: true },
      select: { id: true },
    })
  }

  let schoolClass = await prisma.class.findFirst({
    where: { academicYearId: academicYear.id, name: className },
    select: { id: true },
  })
  if (!schoolClass) {
    const gradeMatch = className.match(/\d+/)
    schoolClass = await prisma.class.create({
      data: {
        academicYearId: academicYear.id,
        name: className,
        gradeLevel: gradeMatch ? Number(gradeMatch[0]) : 1,
      },
      select: { id: true },
    })
  }

  const existingSubject = await prisma.classSubject.findFirst({
    where: { classId: schoolClass.id, subjectId: subject.id, teacherId: employee.id },
    select: { id: true },
  })
  if (existingSubject) return existingSubject.id

  const createdSubject = await prisma.classSubject.create({
    data: { classId: schoolClass.id, subjectId: subject.id, teacherId: employee.id },
    select: { id: true },
  })
  return createdSubject.id
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Войдите в личный кабинет через Google' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, message: 'Некорректные данные' }, { status: 400 })
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ success: false, message: 'Некорректные данные' }, { status: 400 })
  }

  const input = body as Record<string, unknown>
  const action = text(input.action)

  try {
    if (action === 'createLesson') {
      const employee = await prisma.employee.findUnique({
        where: { userId: session.user.id },
        select: { id: true, positionTitle: true },
      })
      if (!employee) return NextResponse.json({ success: false, message: 'Профиль учителя не найден' }, { status: 403 })

      const classSubjectId = text(input.classSubjectId)
      const className = text(input.className)
      const lessonDate = text(input.lessonDate)
      const startTime = text(input.startTime)
      const endTime = text(input.endTime)
      const topic = text(input.topic)
      const homeworkSummary = text(input.homeworkSummary)
      if ((!classSubjectId && !className) || !lessonDate || !startTime || !endTime || !topic) {
        return NextResponse.json({ success: false, message: 'Заполните класс, дату, время и тему урока' }, { status: 400 })
      }
      const resolvedClassSubjectId = await resolveTeacherClassSubject(employee, classSubjectId, className)
      if (!resolvedClassSubjectId) return NextResponse.json({ success: false, message: 'Укажите класс или дождитесь назначения предмета администрацией' }, { status: 403 })

      const lesson = await prisma.lesson.create({
        data: {
          classSubjectId: resolvedClassSubjectId,
          actualTeacherId: employee.id,
          lessonDate: new Date(`${lessonDate}T00:00:00.000Z`),
          startTime: dateAtTime(lessonDate, startTime),
          endTime: dateAtTime(lessonDate, endTime),
          topic,
          homeworkSummary: homeworkSummary || null,
          status: 'scheduled',
        },
        select: { id: true },
      })
      return NextResponse.json({ success: true, id: lesson.id })
    }

    if (action === 'createAssignment') {
      const employee = await prisma.employee.findUnique({
        where: { userId: session.user.id },
        select: { id: true, positionTitle: true },
      })
      if (!employee) return NextResponse.json({ success: false, message: 'Профиль учителя не найден' }, { status: 403 })

      const classSubjectId = text(input.classSubjectId)
      const className = text(input.className)
      const lessonId = text(input.lessonId) || null
      const title = text(input.title)
      const description = text(input.description)
      const dueDate = text(input.dueDate)
      if ((!classSubjectId && !className) || !title) {
        return NextResponse.json({ success: false, message: 'Выберите класс и название задания' }, { status: 400 })
      }
      const resolvedClassSubjectId = await resolveTeacherClassSubject(employee, classSubjectId, className)
      if (!resolvedClassSubjectId) return NextResponse.json({ success: false, message: 'Укажите класс или дождитесь назначения предмета администрацией' }, { status: 403 })

      const assignment = await prisma.assignment.create({
        data: {
          classSubjectId: resolvedClassSubjectId,
          lessonId,
          teacherId: employee.id,
          title,
          description: description || null,
          dueAt: dueDate ? new Date(`${dueDate}T23:59:59.000Z`) : null,
          isPublished: true,
        },
        select: { id: true },
      })
      return NextResponse.json({ success: true, id: assignment.id })
    }

    if (action === 'submitAssignment') {
      const student = await prisma.student.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      })
      if (!student) return NextResponse.json({ success: false, message: 'Профиль ученика не найден' }, { status: 403 })

      const assignmentId = text(input.assignmentId)
      const answerText = text(input.answerText)
      if (!assignmentId) return NextResponse.json({ success: false, message: 'Не выбрано домашнее задание' }, { status: 400 })

      const assignment = await prisma.assignment.findFirst({
        where: {
          id: assignmentId,
          isPublished: true,
          classSubject: {
            class: {
              classEnrollments: {
                some: { studentId: student.id, status: 'active' },
              },
            },
          },
        },
        select: { id: true },
      })
      if (!assignment) return NextResponse.json({ success: false, message: 'Это задание вам недоступно' }, { status: 403 })

      await prisma.submission.upsert({
        where: { assignmentId_studentId: { assignmentId, studentId: student.id } },
        update: { answerText: answerText || null, submittedAt: new Date(), status: 'submitted' },
        create: { assignmentId, studentId: student.id, answerText: answerText || null, status: 'submitted' },
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false, message: 'Неизвестное действие' }, { status: 400 })
  } catch (error) {
    console.error('[dashboard/workspace]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить данные' }, { status: 500 })
  }
}
