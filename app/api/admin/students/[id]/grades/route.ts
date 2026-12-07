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

    console.log('[grades/POST] Request:', { studentId, subject, grade, comment })

    if (!subject || !grade) {
      console.log('[grades/POST] Missing subject or grade')
      return NextResponse.json(
        { success: false, message: 'Укажите предмет и оценку' },
        { status: 400 }
      )
    }

    // Находим или создаем предмет
    // Поле name - это JSON, поэтому ищем по code
    const subjectCode = subject.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
    
    let subjectRecord = await prisma.subject.findFirst({
      where: { code: subjectCode },
    })

    if (!subjectRecord) {
      console.log('[grades/POST] Creating new subject:', subject)
      subjectRecord = await prisma.subject.create({
        data: {
          name: { ru: subject, kg: subject, en: subject }, // JSON для мультиязычности
          code: subjectCode,
        },
      })
    }

    console.log('[grades/POST] Subject found/created:', subjectRecord.id)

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

    console.log('[grades/POST] Student:', student?.id, 'Class enrollments:', student?.classEnrollments.length)

    if (!student || !student.classEnrollments[0]) {
      console.log('[grades/POST] Student not found or not in class')
      return NextResponse.json(
        { success: false, message: 'Ученик не найден или не назначен в класс' },
        { status: 404 }
      )
    }

    const classId = student.classEnrollments[0].classId
    console.log('[grades/POST] Class ID:', classId)

    // Находим или создаем ClassSubject
    let classSubject = await prisma.classSubject.findFirst({
      where: {
        classId,
        subjectId: subjectRecord.id,
      },
    })

    if (!classSubject) {
      console.log('[grades/POST] ClassSubject not found, looking for teacher...')
      // Нужен учитель - берем первого доступного сотрудника
      let teacher = await prisma.employee.findFirst({
        where: { isTeacher: true }
      })
      
      if (!teacher) {
        console.log('[grades/POST] No teacher found, creating default admin teacher...')
        // Создадим дефолтного учителя-админа, если его нет
        teacher = await prisma.employee.create({
          data: {
            firstName: 'Администратор',
            lastName: 'Системы',
            personnelNumber: 'SYS001',
            isTeacher: true,
            status: 'active',
          }
        })
      }

      console.log('[grades/POST] Creating ClassSubject with teacher:', teacher.id)
      classSubject = await prisma.classSubject.create({
        data: {
          classId,
          subjectId: subjectRecord.id,
          teacherId: teacher.id,
        },
      })
    }

    console.log('[grades/POST] ClassSubject:', classSubject.id)

    // Находим текущий учебный период
    let term = await prisma.academicTerm.findFirst({
      where: {
        academicYear: { status: 'active' }
      },
    })

    if (!term) {
      console.log('[grades/POST] No active term, looking for active year...')
      // Создаем дефолтный период
      let year = await prisma.academicYear.findFirst({
        where: { status: 'active' },
      })
      
      if (!year) {
        console.log('[grades/POST] No active year, creating one...')
        year = await prisma.academicYear.create({
          data: {
            name: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
            startDate: new Date(new Date().getFullYear(), 8, 1), // 1 сентября
            endDate: new Date(new Date().getFullYear() + 1, 5, 31), // 31 мая
            status: 'active',
          },
        })
      }
      
      console.log('[grades/POST] Creating term for year:', year.id)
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

    console.log('[grades/POST] Term:', term.id)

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

    console.log('[grades/POST] Numeric value:', numericValue)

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

    console.log('[grades/POST] Grade created:', newGrade.id)

    return NextResponse.json({
      success: true,
      message: 'Оценка добавлена',
      grade: newGrade,
    })
  } catch (error) {
    console.error('[grades/POST] Error:', error)
    return NextResponse.json(
      { success: false, message: `Ошибка добавления оценки: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    )
  }
}
