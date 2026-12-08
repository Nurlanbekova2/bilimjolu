import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const studentId = id

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentCode: true,
        birthDate: true,
        gender: true,
        address: true,
        notes: true,
        experiencePoints: true,
        user: {
          select: {
            email: true,
          },
        },
        classEnrollments: {
          where: { status: 'active' },
          include: {
            class: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          take: 1,
        },
        badges: {
          include: {
            badge: {
              select: {
                id: true,
                name: true,
                description: true,
                icon: true,
                color: true,
              },
            },
          },
          orderBy: {
            awardedAt: 'desc',
          },
        },
        grades: {
          include: {
            classSubject: {
              include: {
                subject: {
                  select: {
                    name: true,
                  },
                },
              },
            },
            academicTerm: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            gradedAt: 'desc',
          },
          take: 50,
        },
        behaviorNotes: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 20,
        },
      },
    })

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Ученик не найден' },
        { status: 404 }
      )
    }

    const currentClass = student.classEnrollments[0]?.class

    // Вычисляем уровень из XP (каждые 100 XP = 1 уровень)
    const level = Math.floor(student.experiencePoints / 100) + 1

    const formattedStudent = {
      id: student.id,
      firstName: student.firstName,
      lastName: student.lastName,
      studentCode: student.studentCode,
      dateOfBirth: student.birthDate?.toISOString() || null,
      gender: student.gender,
      email: student.user?.email || null,
      phone: null, // phone field doesn't exist in schema
      address: student.address,
      class: currentClass || null,
      xp: student.experiencePoints ?? 0,
      level: level,
      badges: student.badges.map(sb => ({
        id: sb.id,
        name: typeof sb.badge.name === 'object' && sb.badge.name !== null
          ? (sb.badge.name as Record<string, string>).ru || (sb.badge.name as Record<string, string>).kg || 'Значок'
          : String(sb.badge.name),
        icon: sb.badge.icon,
        color: sb.badge.color,
        awardedAt: sb.awardedAt.toISOString(),
        note: sb.note,
      })),
      grades: student.grades.map(g => ({
        id: g.id,
        subject: typeof g.classSubject.subject.name === 'object' && g.classSubject.subject.name !== null
          ? (g.classSubject.subject.name as Record<string, string>).ru || 'Предмет'
          : String(g.classSubject.subject.name),
        value: g.valueDisplay,
        numericValue: g.numericValue ? Number(g.numericValue) : null,
        term: typeof g.academicTerm.name === 'object' && g.academicTerm.name !== null
          ? (g.academicTerm.name as Record<string, string>).ru || 'Четверть'
          : String(g.academicTerm.name),
        gradedAt: g.gradedAt.toISOString(),
        comment: g.comment,
      })),
      behaviorNotes: student.behaviorNotes.map(note => ({
        id: note.id,
        category: note.category,
        title: note.title,
        description: note.description,
        createdAt: note.createdAt.toISOString(),
      })),
    }

    return NextResponse.json({
      success: true,
      student: formattedStudent,
    })
  } catch (error) {
    console.error('Error fetching student details:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка получения данных ученика' },
      { status: 500 }
    )
  }
}
