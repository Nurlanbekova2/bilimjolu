import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { GRADE_TYPES } from '@/lib/content'

export const dynamic = 'force-dynamic'

async function getTeacher() {
  const session = await auth()
  if (!session?.user?.id) return { response: NextResponse.json({ success: false, message: 'Требуется вход' }, { status: 401 }) }
  const role = await prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } })
  const employee = await prisma.employee.findUnique({ where: { userId: session.user.id }, select: { id: true, isTeacher: true, status: true } })
  if (!role || !employee?.isTeacher || employee.status !== 'active') {
    return { response: NextResponse.json({ success: false, message: 'Доступ только для подтверждённых учителей' }, { status: 403 }) }
  }
  return { employee }
}

export async function GET() {
  try {
    const access = await getTeacher()
    if ('response' in access) return access.response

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
    const [enrollments, terms, grades] = await Promise.all([
      prisma.classEnrollment.findMany({
        where: { classId: { in: classIds }, status: 'active' },
        select: { classId: true, student: { select: { id: true, firstName: true, lastName: true, studentCode: true } } },
        orderBy: [{ student: { lastName: 'asc' } }, { student: { firstName: 'asc' } }],
      }),
      prisma.academicTerm.findMany({
        where: { academicYearId: { in: [...new Set(classSubjects.map(item => item.class.academicYearId))] } },
        select: { id: true, name: true, academicYearId: true },
        orderBy: [{ orderIndex: 'asc' }],
      }),
      prisma.grade.findMany({
        where: { classSubjectId: { in: subjectIds } },
        select: { id: true, studentId: true, classSubjectId: true, academicTermId: true, valueDisplay: true, gradeType: true, comment: true, gradedAt: true },
        orderBy: { gradedAt: 'desc' }, take: 500,
      }),
    ])
    return NextResponse.json({
      success: true,
      classSubjects: classSubjects.map(item => ({ id: item.id, classId: item.classId, className: item.class.name, academicYearId: item.class.academicYearId, subjectId: item.subjectId, subjectName: typeof item.subject.name === 'object' ? ((item.subject.name as Record<string, string>).ru ?? '') : String(item.subject.name) })),
      students: enrollments.map(item => ({ classId: item.classId, id: item.student.id, name: `${item.student.lastName} ${item.student.firstName}`, code: item.student.studentCode ?? '' })),
      terms,
      grades: grades.map(item => ({ ...item, gradedAt: item.gradedAt.toISOString() })),
    })
  } catch (error) {
    console.error('[teacher/grades GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить оценки' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await getTeacher()
    if ('response' in access) return access.response
    const body = await request.json() as Record<string, unknown>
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
    if (Number.isFinite(numeric) && (numeric < 1 || numeric > 5)) return NextResponse.json({ success: false, message: 'Оценка должна быть от 1 до 5' }, { status: 400 })
    const grade = await prisma.grade.create({ data: {
      studentId, classSubjectId, academicTermId: termId, gradeType,
      valueDisplay: value, numericValue: Number.isFinite(numeric) ? numeric : null,
      comment: typeof body.comment === 'string' ? body.comment.trim().slice(0, 500) || null : null,
    }, select: { id: true } })
    return NextResponse.json({ success: true, id: grade.id })
  } catch (error) {
    console.error('[teacher/grades POST]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить оценку' }, { status: 500 })
  }
}
