import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// TODO: Получить ID текущего ученика из сессии
async function getCurrentStudentId(): Promise<string | null> {
  // Временная заглушка - в реальном проекте здесь должна быть проверка JWT токена или сессии
  // Для тестирования можно вернуть ID первого ученика
  const student = await prisma.student.findFirst({ where: { status: 'active' } })
  return student?.id || null
}

export async function GET(request: NextRequest) {
  try {
    const studentId = await getCurrentStudentId()
    
    if (!studentId) {
      return NextResponse.json(
        { success: false, message: 'Ученик не найден' },
        { status: 404 }
      )
    }

    // Получаем данные ученика
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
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

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Ученик не найден' },
        { status: 404 }
      )
    }

    // Получаем расписание для класса ученика
    const classId = student.classEnrollments[0]?.class.id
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

    // Получаем регламенты (используем временное хранилище из regulations API)
    // В реальном проекте это должна быть отдельная таблица в БД
    const regulationsResponse = await fetch(`${request.nextUrl.origin}/api/admin/regulations`)
    const regulationsData = await regulationsResponse.json()
    const regulations = regulationsData.rules || []

    // Вычисляем статистику по оценкам
    const grades = student.grades.filter(g => g.numericValue !== null)
    const numericGrades = grades.map(g => Number(g.numericValue))
    const averageGrade = numericGrades.length > 0
      ? numericGrades.reduce((sum, g) => sum + g, 0) / numericGrades.length
      : 0

    // Формируем ответ
    return NextResponse.json({
      success: true,
      data: {
        student: {
          id: student.id,
          name: `${student.lastName} ${student.firstName}`,
          firstName: student.firstName,
          lastName: student.lastName,
          studentCode: student.studentCode,
          className: student.classEnrollments[0]?.class.name || null,
          gradeLevel: student.classEnrollments[0]?.class.gradeLevel || null,
        },
        badges: student.badges.map((sb) => ({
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
          recent: student.grades.map((g) => ({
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
        behaviorNotes: student.behaviorNotes.map((note) => ({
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
