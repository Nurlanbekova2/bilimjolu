import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalEmployees,
      totalParents,
      totalClasses,
      totalSubjects,
      currentYear,
      recentPayments,
      attendanceStats,
    ] = await Promise.all([
      prisma.student.count({ where: { status: 'active' } }),
      prisma.employee.count({ where: { isTeacher: true, status: 'active' } }),
      prisma.employee.count({ where: { status: 'active' } }),
      prisma.parent.count(),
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
    ])

    const revenueTotal = recentPayments.reduce((sum, p) => sum + Number(p.amount), 0)

    const attendanceMap: Record<string, number> = {}
    attendanceStats.forEach((a) => { attendanceMap[a.status] = a._count.status })

    return NextResponse.json({
      success: true,
      stats: {
        participants: { students: totalStudents, teachers: totalTeachers, employees: totalEmployees, parents: totalParents },
        academic: { classes: totalClasses, subjects: totalSubjects, currentYear: currentYear?.name ?? 'Не задан' },
        finance: { revenueTotal },
        attendance: attendanceMap,
      },
    })
  } catch (err) {
    console.error('[admin/analytics GET]', err)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
