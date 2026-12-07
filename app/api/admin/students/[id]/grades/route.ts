import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const studentId = id
    const body = await request.json()
    const { subject, grade, comment } = body

    if (!subject || !grade) {
      return NextResponse.json(
        { success: false, message: 'Укажите предмет и оценку' },
        { status: 400 }
      )
    }

    // Находим или создаем предмет
    let subjectRecord = await prisma.subject.findFirst({
      where: { name: subject },
    })

    if (!subjectRecord) {
      subjectRecord = await prisma.subject.create({
        data: {
          name: subject,
          code: subject.toLowerCase().replace(/\s+/g, '_'),
        },
      })
    }

    // Получаем класс ученика
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        classEnrollments: {
          where: { status: 'active' },
          take: 1,
        },
      },
    })

    if (!student || !student.classEnrollments[0]) {
      return NextResponse.json(
        { success: false, message: 'Ученик не найден или не назначен в класс' },
        { status: 404 }
      )
    }

    const classId = student.classEnrollments[0].classId

    // Находим или создаем ClassSubject
    let classSubject = await prisma.classSubject.findFirst({
      where: {
        classId,
        subjectId: subjectRecord.id,
      },
    })

    if (!classSubject) {
      // Нужен учитель - берем первого доступного сотрудника
      let teacher = await prisma.employee.findFirst({
        where: { isTeacher: true }
      })
      if (!teacher) {
        return NextResponse.json(
          { success: false, message: 'Не найден учитель для назначения предмета' },
          { status: 400 }
        )
      }

      classSubject = await prisma.classSubject.create({
        data: {
          classId,
          subjectId: subjectRecord.id,
          teacherId: teacher.id,
        },
      })
    }

    // Находим текущий учебный период
    let term = await prisma.academicTerm.findFirst({
      where: {
        academicYear: { status: 'active' }
      },
    })

    if (!term) {
      // Создаем дефолтный период
      const year = await prisma.academicYear.findFirst({
        where: { status: 'active' },
      })
      if (!year) {
        return NextResponse.json(
          { success: false, message: 'Не найден активный учебный год' },
          { status: 400 }
        )
      }
      term = await prisma.academicTerm.create({
        data: {
          academicYearId: year.id,
          name: 'Текущая четверть',
          orderIndex: 1,
          startDate: new Date(),
          endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // +90 дней
        },
      })
    }

    // Определяем числовое значение оценки
    let numericValue: number | null = null
    const gradeUpper = grade.toString().toUpperCase()
    if (['5', 'A', 'ОТЛИЧНО'].includes(gradeUpper)) numericValue = 5
    else if (['4', 'B', 'ХОРОШО'].includes(gradeUpper)) numericValue = 4
    else if (['3', 'C', 'УДОВЛЕТВОРИТЕЛЬНО'].includes(gradeUpper)) numericValue = 3
    else if (['2', 'D', 'F', 'НЕУДОВЛЕТВОРИТЕЛЬНО'].includes(gradeUpper)) numericValue = 2
    else {
      const parsed = parseFloat(grade)
      if (!isNaN(parsed)) numericValue = parsed
    }

    // Создаем оценку
    const newGrade = await prisma.grade.create({
      data: {
        studentId,
        classSubjectId: classSubject.id,
        academicTermId: term.id,
        gradeType: 'current',
        valueDisplay: grade.toString(),
        numericValue,
        weight: 1,
        comment: comment || null,
        gradedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Оценка добавлена',
      grade: newGrade,
    })
  } catch (error) {
    console.error('Error adding grade:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка добавления оценки' },
      { status: 500 }
    )
  }
}
