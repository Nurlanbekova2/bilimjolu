import { NextResponse, NextRequest } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { hasStudentRole } from '@/lib/student'
import { pickCurrentTerm } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/**
 * GET /api/student/grades
 * Возвращает оценки текущего ученика
 * Параметры: ?auto=1 (автовыбор текущей четверти) или ?termId=xxx
 */
export async function GET(request: NextRequest) {
  const session = await auth()
  
  console.log('[student/grades] === START ===')
  console.log('[student/grades] Session user ID:', session?.user?.id)
  
  if (!session?.user?.id) {
    console.log('[student/grades] No session, returning 401')
    return NextResponse.json({ 
      success: false, 
      message: 'Не авторизован',
      reason: 'unauthenticated' 
    }, { status: 401 })
  }
  if (!await hasStudentRole(session.user.id)) return NextResponse.json({ success: false, message: 'Доступ только для ученика', reason: 'not-student' }, { status: 403 })

  try {
    const { searchParams } = new URL(request.url)
    const auto = searchParams.get('auto')
    const termId = searchParams.get('termId')
    
    console.log('[student/grades] Params:', { auto, termId })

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

    console.log('[student/grades] Student found:', student ? 'yes' : 'no')
    if (student) {
      console.log('[student/grades] Student ID:', student.id)
      console.log('[student/grades] Student name:', student.firstName, student.lastName)
      console.log('[student/grades] Class enrollments:', student.classEnrollments.length)
    }

    if (!student) {
      console.log('[student/grades] Student not found for user:', session.user.id)
      return NextResponse.json({ 
        success: false, 
        message: 'Профиль ученика не найден',
        reason: 'not-student'
      }, { status: 404 })
    }

    const classEnrollment = student.classEnrollments[0]
    const className = classEnrollment?.class?.name ?? null
    
    console.log('[student/grades] Class name:', className)

    // Если ученик не в классе
    if (!classEnrollment) {
      console.log('[student/grades] No class enrollment, returning no-class')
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
    
    console.log('[student/grades] Active year:', activeYear?.id, activeYear?.name)

    // Получаем четверти отдельным запросом
    const terms = activeYear ? await prisma.academicTerm.findMany({
      where: { academicYearId: activeYear.id },
      orderBy: { orderIndex: 'asc' },
    }) : []
    
    console.log('[student/grades] Terms found:', terms.length)

    const currentTermId = (pickCurrentTerm(terms) ?? terms[0])?.id ?? null
    console.log('[student/grades] Current term ID:', currentTermId)

    // Определяем, какие оценки загружать
    const gradeWhere: Prisma.GradeWhereInput = {
      studentId: student.id,
    }

    if (termId) {
      gradeWhere.academicTermId = termId
    } else if (!auto && activeYear) {
      // Если нет auto и нет termId, загружаем все оценки за год
      gradeWhere.academicTerm = {
        academicYearId: activeYear.id,
      }
    } else if (currentTermId) {
      // auto=1: загружаем текущую четверть
      gradeWhere.academicTermId = currentTermId
    }
    // Если нет термина и года, загружаем все оценки студента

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
    
    console.log('[student/grades] Grades found:', grades.length)
    if (grades.length > 0) {
      console.log('[student/grades] First grade:', {
        subject: grades[0].classSubject.subject.name,
        value: grades[0].valueDisplay,
        numeric: grades[0].numericValue,
        date: grades[0].gradedAt,
      })
    }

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
      // Quarter and year grades are results, not marks to average.
      const nums = s.grades.filter(g => g.type !== 'term' && g.type !== 'year')
        .map(g => g.numeric)
        .filter((n): n is number => n !== null && n >= 2 && n <= 5)
      s.average = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null
      return s
    })
    
    console.log('[student/grades] Subjects processed:', subjects.length)
    console.log('[student/grades] Subject summary:', subjects.map(s => ({ 
      name: s.name, 
      gradesCount: s.grades.length,
      average: s.average 
    })))

    // Вычисляем общую статистику
    const allNums = grades.filter(g => g.gradeType !== 'term' && g.gradeType !== 'year')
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
    
    console.log('[student/grades] Stats:', stats)
    console.log('[student/grades] === END SUCCESS ===')

    return NextResponse.json({
      success: true,
      className,
      terms: terms.map(t => ({ id: t.id, name: t.name })),
      currentTermId,
      subjects,
      stats,
      reason: null,
    })
  } catch (err) {
    console.error('[student/grades] === ERROR ===', err)
    return NextResponse.json({ 
      success: false, 
      message: 'Ошибка сервера',
      reason: 'error'
    }, { status: 500 })
  }
}
