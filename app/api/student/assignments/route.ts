import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { homeworkTitle, pickText } from '@/lib/content'
import { assignmentKey, listWorkFiles, readWorkFiles, replaceWorkFiles, submissionKey } from '@/lib/work-files'
import { MAX_WORK_FILES } from '@/lib/work-file-limits'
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
    const files = await listWorkFiles(rows.flatMap(a => [assignmentKey(a.id), ...a.submissions.map(s => submissionKey(s.id))]))
    return NextResponse.json({
      success: true,
      assignments: rows.map(a => {
        const s = a.submissions[0]
        return {
          id: a.id, title: homeworkTitle(a.title, pickText(a.classSubject.subject.name, lang)), description: a.description, dueAt: a.dueAt?.toISOString() ?? null,
          subject: pickText(a.classSubject.subject.name, lang), teacher: `${a.teacher.lastName} ${a.teacher.firstName}`,
          status: s && s.status !== 'draft' ? s.status : 'todo',
          files: files.get(assignmentKey(a.id)) ?? [], answerFiles: (s && files.get(submissionKey(s.id))) ?? [],
          answerText: s?.answerText ?? '', teacherComment: s?.teacherComment ?? null,
        }
      }),
    })
  } catch (error) {
    console.error('[student/assignments GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить задания' }, { status: 500 })
  }
}

/** POST form { assignmentId, answerText?, files*, keep* } — hand in the work; keep lists the earlier files to leave. */
export async function POST(request: NextRequest) {
  const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status })
  try {
    const me = await getCurrentStudent()
    if (me.status === 'unauthenticated') return fail('Требуется вход', 401)
    if (me.status !== 'ok' || !me.class) return fail('Доступ только для ученика класса', 403)
    const form = await request.formData().catch(() => null)
    const str = (key: string) => { const v = form?.get(key); return typeof v === 'string' ? v.trim() : '' }
    const assignmentId = str('assignmentId'), answerText = str('answerText').slice(0, 10000) || null
    if (!form || !assignmentId) return fail('Не выбрано домашнее задание', 400)
    const attached = await readWorkFiles(form)
    if ('message' in attached) return fail(attached.message, 400)

    const studentId = me.student.id
    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, isPublished: true, classSubject: { classId: me.class.id } },
      select: { dueAt: true, classSubjectId: true, submissions: { where: { studentId }, select: { status: true } } },
    })
    if (!assignment) return fail('Это задание вам недоступно', 403)
    if (assignment.submissions[0]?.status === 'reviewed') return fail('Учитель уже принял эту работу', 409)
    const isLate = !!assignment.dueAt && assignment.dueAt < new Date()

    await prisma.$transaction(async tx => {
      const row = await tx.submission.upsert({
        where: { assignmentId_studentId: { assignmentId, studentId } },
        update: { answerText, submittedAt: new Date(), isLate, status: 'submitted' },
        create: { assignmentId, studentId, answerText, isLate, status: 'submitted' },
        select: { id: true },
      })
      const saved = await replaceWorkFiles(tx, {
        key: submissionKey(row.id), classSubjectId: assignment.classSubjectId, authorUserId: me.userId, files: attached.files,
        keep: form.getAll('keep').filter((v): v is string => typeof v === 'string'),
      })
      if (!saved) throw new Error('TOO_MANY_FILES')
    }, { timeout: 25_000, maxWait: 10_000 })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof Error && error.message === 'TOO_MANY_FILES') return fail(`Можно прикрепить не больше ${MAX_WORK_FILES} файлов`, 400)
    console.error('[student/assignments POST]', error)
    return fail('Не удалось отправить работу', 500)
  }
}
