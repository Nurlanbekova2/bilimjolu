import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

import { homeworkTitle } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Получаем последние активности из разных источников
    
    // 1. Последние оценки
    const recentGrades = await prisma.grade.findMany({
      take: 5,
      orderBy: { gradedAt: 'desc' },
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
            subject: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    })

    // 2. Последние записи о поведении
    const recentBehavior = await prisma.behaviorNote.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentCode: true,
          },
        },
      },
    })

    // 3. Последние выданные достижения (badges)
    const recentBadges = await prisma.studentBadge.findMany({
      take: 5,
      orderBy: { awardedAt: 'desc' },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentCode: true,
          },
        },
        badge: {
          select: {
            name: true,
          },
        },
      },
    })

    // 4. Последние домашние задания
    const recentAssignments = await prisma.assignment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        classSubject: {
          include: {
            subject: {
              select: {
                name: true,
              },
            },
            class: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    })

    // 5. Последняя посещаемость
    const recentAttendance = await prisma.attendance.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      where: {
        status: { not: 'present' }, // Показываем только отсутствия
      },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentCode: true,
          },
        },
      },
    })

    // Формируем объединённый массив активностей
    const activities = [
      ...recentGrades.map(grade => {
        const studentName = `${grade.student.firstName} ${grade.student.lastName}`
        const subjectName = typeof grade.classSubject.subject.name === 'object' 
          ? (grade.classSubject.subject.name as any).ru 
          : grade.classSubject.subject.name
        return {
          id: `grade-${grade.id}`,
          type: 'grade' as const,
          studentName,
          description: `Оценка ${grade.valueDisplay} по предмету "${subjectName}"`,
          timestamp: grade.gradedAt.toISOString(),
          status: 'neutral' as const,
        }
      }),
      ...recentBehavior.map(note => ({
        id: `behavior-${note.id}`,
        type: 'behavior' as const,
        studentName: `${note.student.firstName} ${note.student.lastName}`,
        description: note.title,
        timestamp: note.createdAt.toISOString(),
        status: note.category === 'positive' ? 'positive' as const : note.category === 'negative' ? 'negative' as const : 'neutral' as const,
      })),
      ...recentBadges.map(badge => {
        const badgeName = typeof badge.badge.name === 'object' 
          ? (badge.badge.name as any).ru 
          : badge.badge.name
        return {
          id: `badge-${badge.id}`,
          type: 'achievement' as const,
          studentName: `${badge.student.firstName} ${badge.student.lastName}`,
          description: `Получен значок "${badgeName}"`,
          timestamp: badge.awardedAt.toISOString(),
          status: 'positive' as const,
        }
      }),
      ...recentAssignments.map(assignment => {
        const subjectName = typeof assignment.classSubject.subject.name === 'object' 
          ? (assignment.classSubject.subject.name as any).ru 
          : assignment.classSubject.subject.name
        return {
          id: `assignment-${assignment.id}`,
          type: 'assignment' as const,
          studentName: assignment.classSubject.class.name,
          description: `Новое задание по "${subjectName}": ${homeworkTitle(assignment.title, subjectName)}`,
          timestamp: assignment.createdAt.toISOString(),
          status: 'neutral' as const,
        }
      }),
      ...recentAttendance.map(att => ({
        id: `attendance-${att.id}`,
        type: 'attendance' as const,
        studentName: `${att.student.firstName} ${att.student.lastName}`,
        description: `${att.status === 'absent' ? 'Отсутствовал' : att.status === 'late' ? 'Опоздал' : 'Уважительная причина'}`,
        timestamp: att.createdAt.toISOString(),
        status: 'negative' as const,
      })),
    ]

    // Сортируем по времени и берём последние 15
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    const topActivities = activities.slice(0, 15)

    return NextResponse.json({
      success: true,
      activities: topActivities,
    })
  } catch (error) {
    console.error('Error fetching activities:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка загрузки активностей' },
      { status: 500 }
    )
  }
}
