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

    const attendance = await prisma.attendance.findMany({
      where: {
        ...(status ? { status } : {}),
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
      },
      orderBy: { createdAt: 'desc' },
      include: {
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
    })

    const result = attendance.map((a) => ({
      id: a.id,
      status: a.status,
      lateMinutes: a.lateMinutes,
      reason: a.reason,
      createdAt: a.createdAt,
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
    const total  = result.length
    const present = result.filter(r => r.status === 'present').length
    const absent  = result.filter(r => r.status === 'absent').length
    const late    = result.filter(r => r.status === 'late').length

    return NextResponse.json({ success: true, attendance: result, total, stats: { present, absent, late } })
  } catch (err) {
    console.error('[admin/attendance GET]', err)
    return NextResponse.json({ success: false, attendance: [], total: 0 }, { status: 500 })
  }
}
