import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Начало сегодняшнего дня (00:00:00)
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    
    // Конец сегодняшнего дня (23:59:59)
    const endOfToday = new Date()
    endOfToday.setHours(23, 59, 59, 999)

    const [
      totalStudents,
      totalTeachers,
      totalEmployees,
      totalClasses,
      totalSubjects,
      currentYear,
      recentPayments,
      attendanceStats,
      activeStudents,
      recentBehaviorNotes,
      pendingAdmissions,
      upcomingExams,
      todayLessons,
      todayGrades,
      pendingAssignments,
      totalBadgesAwarded,
      allGrades,
    ] = await Promise.all([
      prisma.student.count({ where: { status: 'active' } }),
      prisma.employee.count({ where: { isTeacher: true, status: 'active' } }),
      prisma.employee.count({ where: { status: 'active' } }),
      prisma.class.count(),
      prisma.subject.count({ where: { isActive: true } }),
      prisma.academicYear.findFirst({ where: { isCurrent: true } }),
      prisma.payment.findMany({
        where: { status: 'completed' },
        orderBy: { paidAt: 'desc' },
        take: 10,
        select: { amount: true, paidAt: true, paymentMethod: true },
      }),
      prisma.attendance.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      // Активных учеников сегодня
      prisma.student.count({
        where: {
          status: 'active',
          classEnrollments: {
            some: {
              status: 'active',
            },
          },
        },
      }),
      // Записей о поведении за последние 7 дней
      prisma.behaviorNote.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      // Ожидающих заявок на поступление
      prisma.admissionApplication.count({
        where: {
          status: 'pending',
        },
      }),
      // Предстоящих экзаменов в следующие 30 дней
      prisma.exam.count({
        where: {
          scheduledAt: {
            gte: new Date(),
            lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      // Уроков сегодня
      prisma.lesson.count({
        where: {
          lessonDate: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
      }),
      // Оценок выставлено сегодня
      prisma.grade.count({
        where: {
          gradedAt: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
      }),
      // Непроверенных домашних заданий
      prisma.submission.count({
        where: {
          status: 'submitted',
        },
      }),
      // Всего выданных значков
      prisma.studentBadge.count(),
      // Все оценки для расчета среднего балла
      prisma.grade.findMany({
        where: {
          numericValue: { not: null },
        },
        select: {
          numericValue: true,
        },
      }),
    ])

    const revenueTotal = recentPayments.reduce((sum, p) => sum + Number(p.amount), 0)

    const attendanceMap: Record<string, number> = {}
    attendanceStats.forEach((a) => { attendanceMap[a.status] = a._count.status })

    // Вычисляем среднюю посещаемость
    const totalAttendanceCount = attendanceStats.reduce((sum, a) => sum + a._count.status, 0)
    const presentCount = attendanceMap['present'] || 0
    const averageAttendance = totalAttendanceCount > 0 
      ? Math.round((presentCount / totalAttendanceCount) * 100) 
      : 0

    // Вычисляем средний балл
    const numericGrades = allGrades
      .map(g => g.numericValue ? Number(g.numericValue) : null)
      .filter((n): n is number => n !== null && n >= 2 && n <= 5)
    
    const averageGrade = numericGrades.length > 0
      ? numericGrades.reduce((sum, grade) => sum + grade, 0) / numericGrades.length
      : 0

    return NextResponse.json({
      success: true,
      stats: {
        participants: { students: totalStudents, teachers: totalTeachers, employees: totalEmployees },
        academic: { classes: totalClasses, subjects: totalSubjects, currentYear: currentYear?.name ?? 'Не задан' },
        finance: { revenueTotal },
        attendance: attendanceMap,
        // Новые поля для дашборда
        totalStudents,
        totalTeachers,
        totalClasses,
        activeStudents,
        recentBehaviorNotes,
        pendingAdmissions,
        upcomingExams,
        averageAttendance,
        todayLessons,
        todayGrades,
        pendingAssignments,
        totalBadges: totalBadgesAwarded,
        averageGrade,
      },
    })
  } catch (err) {
    console.error('[admin/analytics GET]', err)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
