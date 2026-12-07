import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/test-grades
 * Тестовый эндпоинт для проверки данных ученика
 */
export async function GET() {
  const session = await auth()
  
  console.log('[test-grades] Session:', session?.user?.id ? 'authenticated' : 'not authenticated')
  
  if (!session?.user?.id) {
    return NextResponse.json({ 
      success: false, 
      message: 'Not authenticated',
      session: null
    })
  }

  try {
    // Шаг 1: Найти студента
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentCode: true,
        classEnrollments: {
          where: { status: 'active' },
          take: 1,
          include: {
            class: true,
          },
        },
      },
    })

    console.log('[test-grades] Student found:', student ? 'yes' : 'no')
    console.log('[test-grades] Student ID:', student?.id)
    console.log('[test-grades] Class enrollments:', student?.classEnrollments.length)

    if (!student) {
      return NextResponse.json({
        success: false,
        message: 'Student not found',
        userId: session.user.id
      })
    }

    // Шаг 2: Найти все оценки
    const grades = await prisma.grade.findMany({
      where: {
        studentId: student.id,
      },
      include: {
        classSubject: {
          include: {
            subject: true,
            teacher: true,
          },
        },
        academicTerm: true,
      },
      orderBy: {
        gradedAt: 'desc',
      },
    })

    console.log('[test-grades] Grades found:', grades.length)

    // Шаг 3: Найти активный учебный год
    const activeYear = await prisma.academicYear.findFirst({
      where: { status: 'active' },
    })

    console.log('[test-grades] Active year:', activeYear?.id)

    // Шаг 4: Найти четверти
    const terms = activeYear ? await prisma.academicTerm.findMany({
      where: { academicYearId: activeYear.id },
      orderBy: { orderIndex: 'asc' },
    }) : []

    console.log('[test-grades] Terms found:', terms.length)

    return NextResponse.json({
      success: true,
      debug: {
        userId: session.user.id,
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        studentCode: student.studentCode,
        className: student.classEnrollments[0]?.class?.name ?? null,
        gradesCount: grades.length,
        activeYearId: activeYear?.id ?? null,
        termsCount: terms.length,
        grades: grades.map(g => ({
          id: g.id,
          subject: g.classSubject.subject.name,
          value: g.valueDisplay,
          numeric: g.numericValue ? Number(g.numericValue) : null,
          date: g.gradedAt,
          term: g.academicTerm?.name ?? 'No term',
          teacher: g.classSubject.teacher ? `${g.classSubject.teacher.firstName} ${g.classSubject.teacher.lastName}` : 'No teacher',
        })),
        terms: terms.map(t => ({
          id: t.id,
          name: t.name,
          orderIndex: t.orderIndex,
        })),
      }
    })
  } catch (err) {
    console.error('[test-grades] Error:', err)
    return NextResponse.json({ 
      success: false, 
      message: 'Server error',
      error: err instanceof Error ? err.message : 'Unknown error'
    })
  }
}
