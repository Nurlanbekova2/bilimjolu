import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get('classId')
    const dateFrom = searchParams.get('from')
    const dateTo   = searchParams.get('to')
    const status   = searchParams.get('status')

    const scope = {
        ...(classId || dateFrom || dateTo ? {
          lesson: {
            ...(dateFrom || dateTo ? {
              lessonDate: {
                ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                ...(dateTo   ? { lte: new Date(dateTo)   } : {}),
              },
            } : {}),
            ...(classId ? { classSubject: { classId } } : {}),
          },
        } : {}),
    }
    const [attendance, counts] = await Promise.all([prisma.attendance.findMany({
      where: { ...scope, ...(status ? { status } : {}) },
      orderBy: [{ lesson: { lessonDate: 'desc' } }, { createdAt: 'desc' }],
      include: {
        marker: { select: { name: true, employee: { select: { firstName: true, lastName: true } } } },
        student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
        lesson: {
          include: {
            classSubject: {
              include: {
                subject: { select: { name: true, code: true } },
                class:   { select: { id: true, name: true } },
              },
            },
          },
        },
      },
      take: 500,
    }),
    // Totals cover the chosen class and dates, not only the rows shown.
    prisma.attendance.groupBy({ by: ['status'], where: scope, _count: { _all: true } })])

    const result = attendance.map((a) => ({
      id: a.id,
      status: a.status,
      lateMinutes: a.lateMinutes,
      reason: a.reason,
      createdAt: a.createdAt,
      markedBy: a.marker?.employee ? `${a.marker.employee.lastName} ${a.marker.employee.firstName}` : a.marker?.name ?? '',
      student: {
        id: a.student.id,
        name: `${a.student.lastName} ${a.student.firstName}`,
        studentCode: a.student.studentCode ?? '',
      },
      lesson: {
        id: a.lesson.id,
        date: a.lesson.lessonDate,
        class: a.lesson.classSubject.class,
        subject: typeof a.lesson.classSubject.subject.name === 'object'
          ? ((a.lesson.classSubject.subject.name as Record<string, string>).ru ?? '')
          : String(a.lesson.classSubject.subject.name),
      },
    }))

    // Summary stats
    const countOf = (s: string) => counts.find(c => c.status === s)?._count._all ?? 0

    return NextResponse.json({ success: true, attendance: result, total: result.length, stats: { present: countOf('present'), absent: countOf('absent'), late: countOf('late'), excused: countOf('excused') } })
  } catch (err) {
    console.error('[admin/attendance GET]', err)
    return NextResponse.json({ success: false, attendance: [], total: 0 }, { status: 500 })
  }
}
