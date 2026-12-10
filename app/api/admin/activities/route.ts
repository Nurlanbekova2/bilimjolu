import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/activities
 * Возвращает последние активности в школе (оценки, посещаемость, поведение, достижения)
 */
export async function GET() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ 
      success: false, 
      message: 'Не авторизован' 
    }, { status: 401 })
  }

  // Проверяем роль администратора через UserRole
  const userRole = await prisma.userRole.findFirst({
    where: { 
      userId: session.user.id,
      role: {
        code: 'admin'
      }
    },
  })

  if (!userRole) {
    return NextResponse.json({ 
      success: false, 
      message: 'Доступ запрещен' 
    }, { status: 403 })
  }

  try {
    const activities: Array<{
      id: string
      type: 'grade' | 'attendance' | 'behavior' | 'achievement' | 'assignment'
      studentName: string
      description: string
      timestamp: string
      status?: 'positive' | 'negative' | 'neutral'
    }> = []

    // 1. Последние оценки (последние 5)
    const recentGrades = await prisma.grade.findMany({
      take: 5,
      orderBy: { gradedAt: 'desc' },
      include: {
        student: true,
        classSubject: {
          include: {
            subject: true,
          },
        },
      },
    })

    recentGrades.forEach(grade => {
      const numericValue = grade.numericValue ? Number(grade.numericValue) : null
      const status = numericValue && numericValue >= 4 ? 'positive' : numericValue && numericValue < 3 ? 'negative' : 'neutral'
      
      activities.push({
        id: `grade-${grade.id}`,
        type: 'grade',
        studentName: `${grade.student.firstName} ${grade.student.lastName}`,
        description: `Получил(а) оценку ${grade.valueDisplay} по ${grade.classSubject.subject.name}`,
        timestamp: grade.gradedAt.toISOString(),
        status,
      })
    })

    // 2. Последние записи о посещаемости (последние 5 отсутствий)
    const recentAttendance = await prisma.attendance.findMany({
      take: 5,
      where: {
        status: { not: 'present' },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        student: true,
        lesson: {
          include: {
            classSubject: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
    })

    recentAttendance.forEach(att => {
      const statusText = att.status === 'absent' ? 'отсутствовал(а)' : 
                        att.status === 'late' ? 'опоздал(а)' : 
                        att.status === 'excused' ? 'отсутствовал(а) по уважительной причине' : 'статус неизвестен'
      
      const status = att.status === 'excused' ? 'neutral' : 'negative'
      
      activities.push({
        id: `attendance-${att.id}`,
        type: 'attendance',
        studentName: `${att.student.firstName} ${att.student.lastName}`,
        description: `${statusText} на уроке ${att.lesson.classSubject.subject.name}`,
        timestamp: att.createdAt.toISOString(),
        status,
      })
    })

    // 3. Последние записи о поведении (последние 5)
    const recentBehavior = await prisma.behaviorNote.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        student: true,
      },
    })

    recentBehavior.forEach(note => {
      // Определяем тип по category
      const status = note.category === 'positive' ? 'positive' : 
                    note.category === 'negative' ? 'negative' : 'neutral'
      const typeText = note.category === 'positive' ? '✅ Положительная запись' : 
                      note.category === 'negative' ? '⚠️ Замечание' : '📝 Запись'
      
      activities.push({
        id: `behavior-${note.id}`,
        type: 'behavior',
        studentName: `${note.student.firstName} ${note.student.lastName}`,
        description: `${typeText}: ${note.title}`,
        timestamp: note.createdAt.toISOString(),
        status,
      })
    })

    // 4. Последние достижения (последние 5)
    const recentAchievements = await prisma.studentBadge.findMany({
      take: 5,
      orderBy: { awardedAt: 'desc' },
      include: {
        student: true,
        badge: true,
      },
    })

    recentAchievements.forEach(sb => {
      activities.push({
        id: `achievement-${sb.id}`,
        type: 'achievement',
        studentName: `${sb.student.firstName} ${sb.student.lastName}`,
        description: `Получил(а) значок "${sb.badge.name}"`,
        timestamp: sb.awardedAt.toISOString(),
        status: 'positive',
      })
    })

    // 5. Последние сданные домашние задания (последние 5)
    const recentSubmissions = await prisma.submission.findMany({
      take: 5,
      where: {
        status: 'submitted',
      },
      orderBy: { submittedAt: 'desc' },
      include: {
        student: true,
        assignment: true,
      },
    })

    recentSubmissions.forEach(submission => {
      activities.push({
        id: `assignment-${submission.id}`,
        type: 'assignment',
        studentName: `${submission.student.firstName} ${submission.student.lastName}`,
        description: `Сдал(а) задание "${submission.assignment.title}"`,
        timestamp: submission.submittedAt.toISOString(),
        status: 'neutral',
      })
    })

    // Сортируем все активности по времени (последние сначала)
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    // Берем только последние 10
    const topActivities = activities.slice(0, 10)

    return NextResponse.json({
      success: true,
      activities: topActivities,
      total: activities.length,
    })

  } catch (error) {
    console.error('[admin/activities] Error:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Ошибка при загрузке активностей',
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}
