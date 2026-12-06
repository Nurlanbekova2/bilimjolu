import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const checks = {
      attendance: await prisma.attendance.count(),
      grades: await prisma.grade.count(),
      badges: await prisma.badge.count(),
      students: await prisma.student.count(),
      classes: await prisma.class.count(),
      terms: await prisma.academicTerm.count(),
      years: await prisma.academicYear.count(),
      subjects: await prisma.subject.count(),
      teachers: await prisma.teacher.count(),
    }

    // Проверим примеры данных
    const sampleStudent = await prisma.student.findFirst({
      include: {
        classEnrollments: {
          where: { status: 'active' },
          include: { class: true },
          take: 1
        }
      }
    })

    const sampleGrade = await prisma.grade.findFirst({
      include: {
        student: { select: { firstName: true, lastName: true } },
        classSubject: {
          include: {
            subject: { select: { name: true } }
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      counts: checks,
      samples: {
        student: sampleStudent ? {
          name: `${sampleStudent.firstName} ${sampleStudent.lastName}`,
          class: sampleStudent.classEnrollments[0]?.class.name || 'Не назначен'
        } : null,
        grade: sampleGrade ? {
          student: `${sampleGrade.student.firstName} ${sampleGrade.student.lastName}`,
          value: sampleGrade.valueDisplay,
          subject: sampleGrade.classSubject.subject.name
        } : null
      }
    })
  } catch (error) {
    console.error('Error checking DB:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
