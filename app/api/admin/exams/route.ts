import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get('classId')

    const exams = await prisma.exam.findMany({
      where: classId ? { classSubject: { classId } } : {},
      orderBy: { scheduledAt: 'desc' },
      include: {
        classSubject: {
          include: {
            subject: { select: { name: true, code: true } },
            class:   { select: { id: true, name: true, gradeLevel: true } },
            teacher: { select: { id: true, firstName: true, lastName: true } },
          },
        },
        room:         { select: { id: true, name: true, code: true } },
        academicTerm: { select: { id: true, name: true } },
        _count:       { select: { attempts: true } },
      },
    })

    const result = exams.map((e) => ({
      id: e.id,
      title: e.title,
      examType: e.examType,
      scheduledAt: e.scheduledAt,
      durationMinutes: e.durationMinutes,
      maxScore: Number(e.maxScore),
      passingScore: e.passingScore ? Number(e.passingScore) : null,
      class: e.classSubject.class,
      subject: typeof e.classSubject.subject.name === 'object'
        ? ((e.classSubject.subject.name as Record<string, string>).ru ?? '')
        : String(e.classSubject.subject.name),
      teacher: {
        id: e.classSubject.teacher.id,
        name: `${e.classSubject.teacher.lastName} ${e.classSubject.teacher.firstName}`,
      },
      room: e.room,
      term: e.academicTerm,
      attemptCount: e._count.attempts,
    }))

    return NextResponse.json({ success: true, exams: result, total: result.length })
  } catch (err) {
    console.error('[admin/exams GET]', err)
    return NextResponse.json({ success: false, exams: [], total: 0 }, { status: 500 })
  }
}
