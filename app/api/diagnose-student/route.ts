import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/diagnose-student
 * Диагностика: проверка всех данных в базе
 */
export async function GET() {
  try {
    // Проверяем всех студентов
    const students = await prisma.student.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentCode: true,
        userId: true,
        classEnrollments: {
          where: { status: 'active' },
          include: {
            class: true,
          },
        },
      },
    })

    // Проверяем все оценки
    const allGrades = await prisma.grade.findMany({
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentCode: true,
          },
        },
        classSubject: {
          include: {
            subject: true,
            class: true,
          },
        },
        academicTerm: true,
      },
      orderBy: {
        gradedAt: 'desc',
      },
      take: 20, // Последние 20 оценок
    })

    // Проверяем учебные годы
    const years = await prisma.academicYear.findMany({
      select: {
        id: true,
        name: true,
        status: true,
        startDate: true,
        endDate: true,
      },
    })

    // Проверяем четверти
    const terms = await prisma.academicTerm.findMany({
      include: {
        academicYear: {
          select: {
            name: true,
            status: true,
          },
        },
      },
      orderBy: {
        orderIndex: 'asc',
      },
    })

    // Проверяем классы
    const classesRaw = await prisma.class.findMany({
      select: {
        id: true,
        name: true,
        gradeLevel: true,
      },
    })

    // Подсчитываем студентов для каждого класса отдельно
    const classes = await Promise.all(
      classesRaw.map(async (c) => {
        const enrollmentCount = await prisma.classEnrollment.count({
          where: { 
            classId: c.id,
            status: 'active'
          },
        })
        return {
          ...c,
          studentCount: enrollmentCount,
        }
      })
    )

    return NextResponse.json({
      success: true,
      diagnostics: {
        students: {
          total: students.length,
          withClass: students.filter(s => s.classEnrollments.length > 0).length,
          withUserId: students.filter(s => s.userId).length,
          list: students.map(s => ({
            id: s.id,
            name: `${s.firstName} ${s.lastName}`,
            code: s.studentCode,
            userId: s.userId,
            class: s.classEnrollments[0]?.class?.name ?? null,
          })),
        },
        grades: {
          total: allGrades.length,
          byStudent: allGrades.reduce((acc, g) => {
            const key = g.student.studentCode ?? 'unknown'
            acc[key] = (acc[key] || 0) + 1
            return acc
          }, {} as Record<string, number>),
          list: allGrades.map(g => ({
            id: g.id,
            student: `${g.student.firstName} ${g.student.lastName} (${g.student.studentCode})`,
            subject: g.classSubject.subject.name,
            class: g.classSubject.class.name,
            value: g.valueDisplay,
            numeric: g.numericValue ? Number(g.numericValue) : null,
            term: g.academicTerm?.name ?? 'No term',
            date: g.gradedAt,
          })),
        },
        academicYears: {
          total: years.length,
          active: years.filter(y => y.status === 'active').length,
          list: years.map(y => ({
            id: y.id,
            name: y.name,
            status: y.status,
            dates: `${y.startDate.toISOString().split('T')[0]} - ${y.endDate.toISOString().split('T')[0]}`,
          })),
        },
        terms: {
          total: terms.length,
          byYear: terms.reduce((acc, t) => {
            const key = t.academicYear.name
            acc[key] = (acc[key] || 0) + 1
            return acc
          }, {} as Record<string, number>),
          list: terms.map(t => ({
            id: t.id,
            name: t.name,
            year: t.academicYear.name,
            yearStatus: t.academicYear.status,
            orderIndex: t.orderIndex,
          })),
        },
        classes: {
          total: classes.length,
          list: classes.map(c => ({
            id: c.id,
            name: c.name,
            gradeLevel: c.gradeLevel,
            studentCount: c.studentCount,
          })),
        },
      },
    })
  } catch (err) {
    console.error('[diagnose-student] Error:', err)
    return NextResponse.json({
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }, { status: 500 })
  }
}
