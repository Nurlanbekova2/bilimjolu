import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { getCurrentStudent } from '@/lib/student'

export const dynamic = 'force-dynamic'

/** GET — homework of the student's class with the student's own progress. */
export async function GET(request: NextRequest) {
  try {
    const me = await getCurrentStudent()
    if (me.status === 'unauthenticated') return NextResponse.json({ success: false, reason: 'unauthenticated' }, { status: 401 })
    if (me.status === 'not-student') return NextResponse.json({ success: true, reason: 'not-student', assignments: [] })
    if (!me.class) return NextResponse.json({ success: true, reason: 'no-class', assignments: [] })
    const lang = new URL(request.url).searchParams.get('lang') ?? 'ru'

    const rows = await prisma.assignment.findMany({
      where: { isPublished: true, classSubject: { classId: me.class.id } },
      orderBy: { createdAt: 'desc' }, take: 100,
      include: {
        classSubject: { select: { subject: { select: { name: true } } } },
        teacher: { select: { firstName: true, lastName: true } },
        submissions: { where: { studentId: me.student.id } },
      },
    })
    return NextResponse.json({
      success: true,
      assignments: rows.map(a => {
        const s = a.submissions[0]
        return {
          id: a.id, title: a.title, description: a.description, dueAt: a.dueAt?.toISOString() ?? null,
          subject: pickText(a.classSubject.subject.name, lang), teacher: `${a.teacher.lastName} ${a.teacher.firstName}`,
          status: s && s.status !== 'draft' ? s.status : 'todo',
          answerText: s?.answerText ?? '', teacherComment: s?.teacherComment ?? null,
        }
      }),
    })
  } catch (error) {
    console.error('[student/assignments GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить задания' }, { status: 500 })
  }
}
