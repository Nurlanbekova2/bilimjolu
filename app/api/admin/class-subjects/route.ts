import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'

export const dynamic = 'force-dynamic'

/** GET — who teaches which subject in which class. */
export async function GET() {
  try {
    const rows = await prisma.classSubject.findMany({
      orderBy: [{ class: { gradeLevel: 'asc' } }, { class: { name: 'asc' } }, { subject: { code: 'asc' } }],
      include: {
        class: { select: { id: true, name: true } }, subject: { select: { id: true, name: true } },
        teacher: { select: { id: true, firstName: true, lastName: true, status: true } },
      },
    })
    return NextResponse.json({
      success: true,
      items: rows.map(r => ({
        id: r.id, classId: r.class.id, className: r.class.name, subjectId: r.subject.id, subjectName: pickText(r.subject.name),
        teacherId: r.teacher.id, teacherName: `${r.teacher.lastName} ${r.teacher.firstName}`, teacherActive: r.teacher.status === 'active',
      })),
    })
  } catch (err) {
    console.error('[admin/class-subjects GET]', err)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить данные', items: [] }, { status: 500 })
  }
}

/** POST { classId, subjectId, teacherId } — assign a teacher, or replace the current one. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null) as Record<string, unknown> | null
    const classId = String(body?.classId ?? ''), subjectId = String(body?.subjectId ?? ''), teacherId = String(body?.teacherId ?? '')
    if (!classId || !subjectId || !teacherId) return NextResponse.json({ success: false, message: 'Выберите класс, предмет и учителя' }, { status: 400 })
    const [cls, subject, teacher] = await Promise.all([
      prisma.class.findUnique({ where: { id: classId }, select: { id: true } }),
      prisma.subject.findUnique({ where: { id: subjectId }, select: { id: true } }),
      prisma.employee.findFirst({ where: { id: teacherId, isTeacher: true, status: 'active' }, select: { id: true } }),
    ])
    if (!cls || !subject) return NextResponse.json({ success: false, message: 'Класс или предмет не найден' }, { status: 404 })
    if (!teacher) return NextResponse.json({ success: false, message: 'Учитель не найден или ещё не одобрен' }, { status: 400 })

    const existing = await prisma.classSubject.findFirst({ where: { classId, subjectId }, select: { id: true } })
    const row = existing
      ? await prisma.classSubject.update({ where: { id: existing.id }, data: { teacherId }, select: { id: true } })
      : await prisma.classSubject.create({ data: { classId, subjectId, teacherId }, select: { id: true } })
    return NextResponse.json({ success: true, id: row.id, replaced: !!existing })
  } catch (err) {
    console.error('[admin/class-subjects POST]', err)
    return NextResponse.json({ success: false, message: 'Не удалось закрепить учителя' }, { status: 500 })
  }
}

/** DELETE ?id= — only while nothing depends on it: deleting would also erase grades and homework. */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id') ?? ''
    const row = await prisma.classSubject.findUnique({
      where: { id },
      select: { _count: { select: { grades: true, assignments: true, lessons: true, exams: true, scheduleTemplates: true, learningMaterials: true } } },
    })
    if (!row) return NextResponse.json({ success: false, message: 'Запись не найдена' }, { status: 404 })
    if (Object.values(row._count).some(n => n > 0)) {
      return NextResponse.json({ success: false, message: 'По этому предмету уже есть оценки, уроки, задания или расписание. Вместо удаления выберите другого учителя.' }, { status: 409 })
    }
    await prisma.classSubject.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/class-subjects DELETE]', err)
    return NextResponse.json({ success: false, message: 'Не удалось удалить' }, { status: 500 })
  }
}
