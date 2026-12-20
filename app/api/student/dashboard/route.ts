import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentStudent } from '@/lib/student'

export const dynamic = 'force-dynamic'
export async function GET(request: NextRequest) {
  try {
    const result = await getCurrentStudent()
    
    if (result.status === 'unauthenticated') {
      return NextResponse.json(
        { success: false, message: 'Требуется авторизация' },
        { status: 401 }
      )
    }
    
    // Если пользователь не студент (например, гость), показываем базовый дашборд
    if (result.status === 'not-student') {
      return NextResponse.json({
        success: true,
        data: {
          student: {
            id: null,
            name: 'Гость',
            firstName: 'Гость',
            lastName: '',
            studentCode: null,
            email: null,
            className: null,
            gradeLevel: null,
            experiencePoints: 0,
          },
          badges: [],
          grades: {
            recent: [],
            average: 0,
            total: 0,
          },
          behaviorNotes: [],
          schedule: [],
          regulations: [],
        },
      })
    }
    
    const { student, class: studentClass } = result
    const studentId = student.id
    const classId = studentClass?.id

    // Получаем полные данные ученика
    const fullStudent = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentCode: true,
        notes: true,
        experiencePoints: true,  // ✅ Добавляем XP
        user: {
          select: {
            email: true,
            name: true,
          },
        },
        classEnrollments: {
          where: { status: 'active' },
          include: {
            class: {
              select: {
                id: true,
                name: true,
                gradeLevel: true,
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
          orderBy: { awardedAt: 'desc' },
        },
        grades: {
          include: {
            classSubject: {
              include: {
                subject: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
            academicTerm: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { gradedAt: 'desc' },
          take: 10,
        },
        behaviorNotes: {
          where: { visibleToParents: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    })

    if (!fullStudent) {
      return NextResponse.json(
        { success: false, message: 'Ученик не найден' },
        { status: 404 }
      )
    }

    // Получаем расписание для класса ученика
    let schedule: any[] = []
    
    if (classId) {
      const scheduleData = await prisma.scheduleTemplate.findMany({
        where: {
          classSubject: {
            classId,
          },
        },
        include: {
          classSubject: {
            include: {
              subject: {
                select: {
                  name: true,
                },
              },
              teacher: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          bellSchedule: true,
          room: {
            select: {
              name: true,
              code: true,
            },
          },
        },
        orderBy: [
          { dayOfWeek: 'asc' },
          { bellSchedule: { slotNumber: 'asc' } },
        ],
      })

      schedule = scheduleData.map((item) => ({
        id: item.id,
        dayOfWeek: item.dayOfWeek,
        subjectName: item.classSubject.subject.name,
        teacherName: `${item.classSubject.teacher.lastName} ${item.classSubject.teacher.firstName}`,
        startTime: item.bellSchedule.startTime,
        endTime: item.bellSchedule.endTime,
        room: item.room?.name || item.room?.code || '—',
      }))
    }

    // Получаем регламенты из базы данных
    const allRegulations = await prisma.schoolRegulation.findMany({
      where: {
        isActive: true,
        OR: [
          { classId: null }, // Регламенты для всех классов
          { classId: classId || undefined }, // Регламенты для конкретного класса
        ],
      },
      include: {
        class: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    const regulations = allRegulations.map((reg) => ({
      id: reg.id,
      title: reg.title,
      content: reg.description,
      category: reg.category,
      severity: reg.severity,
      className: reg.class?.name,
      createdAt: reg.createdAt.toISOString(),
    }))

    // Вычисляем статистику по оценкам
    const grades = fullStudent.grades.filter(g => g.numericValue !== null && g.gradeType !== 'term' && g.gradeType !== 'year')
    const numericGrades = grades.map(g => Number(g.numericValue))
    const averageGrade = numericGrades.length > 0
      ? numericGrades.reduce((sum, g) => sum + g, 0) / numericGrades.length
      : 0

    // Формируем ответ
    // Email может быть в user.email (если вошёл через Google) или в notes (если ещё не вошёл)
    let studentEmail = fullStudent.user?.email || null
    if (!studentEmail && fullStudent.notes) {
      try {
        const notesData = JSON.parse(fullStudent.notes)
        studentEmail = notesData.studentEmail || null
      } catch {
        // Ignore JSON parse errors
      }
    }

    // Получаем класс из enrollments
    const activeEnrollment = fullStudent.classEnrollments[0]
    const currentClass = activeEnrollment?.class

    return NextResponse.json({
      success: true,
      data: {
        student: {
          id: fullStudent.id,
          name: `${fullStudent.lastName} ${fullStudent.firstName}`,
          firstName: fullStudent.firstName,
          lastName: fullStudent.lastName,
          studentCode: fullStudent.studentCode || 'Не назначен',
          email: studentEmail,
          className: currentClass?.name || 'Не назначен',
          gradeLevel: currentClass?.gradeLevel || null,
          experiencePoints: fullStudent.experiencePoints,  // ✅ Добавляем XP в ответ
        },
        badges: fullStudent.badges.map((sb) => ({
          id: sb.id,
          badgeId: sb.badge.id,
          name: sb.badge.name,
          description: sb.badge.description,
          icon: sb.badge.icon,
          color: sb.badge.color,
          awardedAt: sb.awardedAt,
          note: sb.note,
        })),
        grades: {
          recent: fullStudent.grades.map((g) => ({
            id: g.id,
            subject: g.classSubject.subject.name,
            term: g.academicTerm.name,
            value: g.valueDisplay,
            numericValue: g.numericValue ? Number(g.numericValue) : null,
            comment: g.comment,
            gradedAt: g.gradedAt,
          })),
          average: Number(averageGrade.toFixed(2)),
          total: grades.length,
        },
        behaviorNotes: fullStudent.behaviorNotes.map((note) => ({
          id: note.id,
          category: note.category,
          title: note.title,
          description: note.description,
          createdAt: note.createdAt,
        })),
        schedule,
        regulations,
      },
    })
  } catch (error) {
    console.error('Error fetching student dashboard:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка получения данных' },
      { status: 500 }
    )
  }
}
