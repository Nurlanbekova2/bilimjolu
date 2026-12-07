import { NextResponse, NextRequest } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/student/grades
 * Возвращает оценки текущего ученика
 * Параметры: ?auto=1 (автовыбор текущей четверти) или ?termId=xxx
 */
export async function GET(request: NextRequest) {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const auto = searchParams.get('auto')
    const termId = searchParams.get('termId')

    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      include: {
        classEnrollments: {
          where: { status: 'active' },
          take: 1,
          include: {
            class: true,
          },
        },
      },
    })

    if (!student) {
      return NextResponse.json({ 
        success: false, 
        message: 'Профиль ученика не найден' 
      }, { status: 404 })
    }

    const classEnrollment = student.classEnrollments[0]
    const className = classEnrollment?.class?.name ?? null

    // Если ученик не в классе
    if (!classEnrollment) {
      return NextResponse.json({
        success: true,
        className: null,
        terms: [],
        currentTermId: null,
        subjects: [],
        reason: 'no-class' as const,
      })
    }

    // Получаем активный учебный год
    const activeYear = await prisma.academicYear.findFirst({
      where: { status: 'active' },
    })

    // Получаем четверти отдельным запросом
    const terms = activeYear ? await prisma.academicTerm.findMany({
      where: { academicYearId: activeYear.id },
      orderBy: { orderIndex: 'asc' },
    }) : []

    const currentTermId = terms[0]?.id ?? null

    // Определяем, какие оценки загружать
    let gradeWhere: any = {
      studentId: student.id,
    }

    if (termId) {
      gradeWhere.academicTermId = termId
    } else if (!auto) {
      // Если нет auto и нет termId, загружаем все оценки за год
      if (activeYear) {
        gradeWhere.academicTerm = {
          academicYearId: activeYear.id,
        }
      }
    } else if (currentTermId) {
      // auto=1: загружаем текущую четверть
      gradeWhere.academicTermId = currentTermId
    }

    // Получаем оценки ученика
    const grades = await prisma.grade.findMany({
      where: gradeWhere,
      include: {
        classSubject: {
          include: {
            subject: true,
          },
        },
        academicTerm: true,
      },
      orderBy: {
        gradedAt: 'desc',
      },
    })

    // Группируем по предметам
    const subjectMap = new Map<string, {
      id: string
      code: string
      name: unknown
      grades: Array<{
        id: string
        value: string
        numeric: number | null
        type: string
        date: string
        comment: string | null
      }>
      average: number | null
    }>()

    grades.forEach(g => {
      const subject = g.classSubject.subject
      if (!subjectMap.has(subject.id)) {
        subjectMap.set(subject.id, {
          id: subject.id,
          code: subject.code,
          name: subject.name,
          grades: [],
          average: null,
        })
      }
      
      // Convert Decimal to number safely
      const numericValue = g.numericValue ? Number(g.numericValue) : null
      
      subjectMap.get(subject.id)!.grades.push({
        id: g.id,
        value: g.valueDisplay,
        numeric: numericValue,
        type: g.gradeType,
        date: g.gradedAt.toISOString(),
        comment: g.comment,
      })
    })

    // Вычисляем средние баллы
    const subjects = Array.from(subjectMap.values()).map(s => {
      const nums = s.grades
        .map(g => g.numeric)
        .filter((n): n is number => n !== null && n >= 2 && n <= 5)
      s.average = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null
      return s
    })

    // Вычисляем общую статистику
    const allNums = grades
      .map(g => g.numericValue ? Number(g.numericValue) : null)
      .filter((n): n is number => n !== null && n >= 2 && n <= 5)

    const stats = {
      totalGrades: grades.length,
      averageGrade: 0,
      excellentCount: 0,
      goodCount: 0,
      satisfactoryCount: 0,
      unsatisfactoryCount: 0,
    }

    if (allNums.length > 0) {
      stats.averageGrade = Math.round((allNums.reduce((a, b) => a + b, 0) / allNums.length) * 100) / 100
      
      allNums.forEach(n => {
        if (n >= 4.5) stats.excellentCount++
        else if (n >= 3.5) stats.goodCount++
        else if (n >= 2.5) stats.satisfactoryCount++
        else stats.unsatisfactoryCount++
      })
    }

    return NextResponse.json({
      success: true,
      className,
      terms: terms.map(t => ({ id: t.id, name: t.name })),
      currentTermId,
      subjects,
      stats,
    })
  } catch (err) {
    console.error('[student/grades GET]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}
