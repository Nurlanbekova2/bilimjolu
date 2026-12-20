import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

import { homeworkTitle, pickText } from '@/lib/content'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get('classId')

    const assignments = await prisma.assignment.findMany({
      where: classId ? { classSubject: { classId } } : {},
      orderBy: { dueAt: 'desc' },
      include: {
        classSubject: {
          include: {
            subject: { select: { name: true, code: true } },
            class:   { select: { id: true, name: true, gradeLevel: true } },
          },
        },
        teacher: { select: { id: true, firstName: true, lastName: true } },
        _count:  { select: { submissions: true } },
      },
    })

    const result = assignments.map((a) => ({
      id: a.id,
      title: homeworkTitle(a.title, pickText(a.classSubject.subject.name)),
      description: a.description,
      dueAt: a.dueAt,
      maxScore: a.maxScore ? Number(a.maxScore) : null,
      isPublished: a.isPublished,
      createdAt: a.createdAt,
      class: a.classSubject.class,
      subject: typeof a.classSubject.subject.name === 'object'
        ? ((a.classSubject.subject.name as Record<string, string>).ru ?? '')
        : String(a.classSubject.subject.name),
      teacher: { id: a.teacher.id, name: `${a.teacher.lastName} ${a.teacher.firstName}` },
      submissionCount: a._count.submissions,
    }))

    return NextResponse.json({ success: true, assignments: result, total: result.length })
  } catch (err) {
    console.error('[admin/assignments GET]', err)
    return NextResponse.json({ success: false, assignments: [], total: 0 }, { status: 500 })
  }
}
