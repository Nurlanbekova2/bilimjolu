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
  employee: { id: string },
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

  if (!classSubjectId && !className) return null
  const existing = await prisma.classSubject.findFirst({
    where: classSubjectId
      ? { id: classSubjectId, teacherId: employee.id }
      : { teacherId: employee.id, class: { name: className } },
    select: { id: true },
  })
  return existing?.id ?? null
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
        select: { id: true, isTeacher: true, status: true },
      })
      const role = await prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } })
      if (!employee?.isTeacher || employee.status !== 'active' || !role) return NextResponse.json({ success: false, message: 'Доступ только для подтверждённых учителей' }, { status: 403 })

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
        select: { id: true, isTeacher: true, status: true },
      })
      const role = await prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } })
      if (!employee?.isTeacher || employee.status !== 'active' || !role) return NextResponse.json({ success: false, message: 'Доступ только для подтверждённых учителей' }, { status: 403 })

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
      if (lessonId && !await prisma.lesson.findFirst({ where: { id: lessonId, classSubjectId: resolvedClassSubjectId, actualTeacherId: employee.id }, select: { id: true } })) {
        return NextResponse.json({ success: false, message: 'Урок не относится к выбранному классу и предмету' }, { status: 400 })
      }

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
      const studentRole = await prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'student' } }, select: { id: true } })
      if (!studentRole) return NextResponse.json({ success: false, message: 'Доступ только для ученика' }, { status: 403 })
      const student = await prisma.student.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      })
      if (!student) return NextResponse.json({ success: false, message: 'Профиль ученика не найден' }, { status: 403 })

      const assignmentId = text(input.assignmentId)
      const answerText = text(input.answerText).slice(0, 10000)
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
        select: { id: true, dueAt: true, submissions: { where: { studentId: student.id }, select: { status: true } } },
      })
      if (!assignment) return NextResponse.json({ success: false, message: 'Это задание вам недоступно' }, { status: 403 })
      if (assignment.submissions[0]?.status === 'reviewed') return NextResponse.json({ success: false, message: 'Учитель уже принял эту работу' }, { status: 409 })
      const isLate = !!assignment.dueAt && assignment.dueAt < new Date()

      await prisma.submission.upsert({
        where: { assignmentId_studentId: { assignmentId, studentId: student.id } },
        update: { answerText: answerText || null, submittedAt: new Date(), isLate, status: 'submitted' },
        create: { assignmentId, studentId: student.id, answerText: answerText || null, isLate, status: 'submitted' },
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false, message: 'Неизвестное действие' }, { status: 400 })
  } catch (error) {
    console.error('[dashboard/workspace]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить данные' }, { status: 500 })
  }
}
