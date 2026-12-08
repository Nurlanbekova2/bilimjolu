import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const classId = searchParams.get('classId') || ''

    // Получаем всех учеников с их оценками
    const students = await prisma.student.findMany({
      where: {
        status: 'active',
        ...(search ? {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { studentCode: { contains: search, mode: 'insensitive' } },
          ],
        } : {}),
      },
      include: {
        classEnrollments: {
          where: {
            status: 'active',
            ...(classId ? { classId } : {}),
          },
          include: {
            class: { select: { id: true, name: true } },
          },
        },
        grades: {
          where: {
            numericValue: { not: null },
          },
          select: {
            numericValue: true,
            valueDisplay: true,
          },
        },
      },
    })

    const stats = students
      .filter(s => !classId || s.classEnrollments.length > 0)
      .map(student => {
        const grades = student.grades.filter(g => g.numericValue !== null)
        const numericGrades = grades.map(g => Number(g.numericValue))
        
        const averageGrade = numericGrades.length > 0
          ? numericGrades.reduce((sum, g) => sum + g, 0) / numericGrades.length
          : 0

        const excellentCount = numericGrades.filter(g => g === 5).length
        const goodCount = numericGrades.filter(g => g === 4).length
        const satisfactoryCount = numericGrades.filter(g => g === 3).length
        const unsatisfactoryCount = numericGrades.filter(g => g === 2).length

        const enrollment = student.classEnrollments[0]

        return {
          studentId: student.id,
          studentName: `${student.lastName} ${student.firstName}`,
          studentCode: student.studentCode,
          className: enrollment?.class.name || null,
          averageGrade: Number(averageGrade.toFixed(2)),
          totalGrades: grades.length,
          excellentCount,
          goodCount,
          satisfactoryCount,
          unsatisfactoryCount,
        }
      })
      .sort((a, b) => b.averageGrade - a.averageGrade)

    return NextResponse.json({
      success: true,
      stats,
    })
  } catch (error) {
    console.error('Error fetching performance stats:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка получения статистики успеваемости' },
      { status: 500 }
    )
  }
}
