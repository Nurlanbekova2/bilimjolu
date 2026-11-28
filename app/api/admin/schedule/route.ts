import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get('classId')
    const dateFrom = searchParams.get('from')
    const dateTo   = searchParams.get('to')

    const lessons = await prisma.lesson.findMany({
      where: {
        ...(classId ? { classSubject: { classId } } : {}),
        ...(dateFrom || dateTo ? {
          lessonDate: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo   ? { lte: new Date(dateTo)   } : {}),
          },
        } : {}),
      },
      orderBy: [{ lessonDate: 'asc' }, { startTime: 'asc' }],
      include: {
        classSubject: {
          include: {
            subject: { select: { id: true, name: true, code: true } },
            class:   { select: { id: true, name: true, gradeLevel: true } },
            teacher: { select: { id: true, firstName: true, lastName: true } },
          },
        },
        actualRoom: { select: { id: true, code: true, name: true } },
      },
      take: 200,
    })

    const result = lessons.map((l) => ({
      id: l.id,
      date: l.lessonDate,
      startTime: l.startTime,
      endTime: l.endTime,
      topic: l.topic,
      status: l.status,
      class: l.classSubject.class,
      subject: {
        id: l.classSubject.subject.id,
        code: l.classSubject.subject.code,
        name: typeof l.classSubject.subject.name === 'object'
          ? ((l.classSubject.subject.name as Record<string, string>).ru ?? '')
          : String(l.classSubject.subject.name),
      },
      teacher: {
        id: l.classSubject.teacher.id,
        name: `${l.classSubject.teacher.lastName} ${l.classSubject.teacher.firstName}`,
      },
      room: l.actualRoom,
    }))

    return NextResponse.json({ success: true, lessons: result, total: result.length })
  } catch (err) {
    console.error('[admin/schedule GET]', err)
    return NextResponse.json({ success: false, lessons: [], total: 0 }, { status: 500 })
  }
}
