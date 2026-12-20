import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { listSent, messageStudents, messageTeachers, recordSent } from '@/lib/school-messages'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** GET — what has been sent, and whom a message can be sent to. */
export async function GET() {
  try {
    const [sent, classes, students, teachers] = await Promise.all([
      listSent(),
      prisma.class.findMany({ orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }], select: { id: true, name: true } }),
      prisma.student.findMany({ where: { status: 'active' }, orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }], select: { id: true, firstName: true, lastName: true } }),
      prisma.employee.findMany({ where: { isTeacher: true, status: 'active' }, orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }], select: { id: true, firstName: true, lastName: true, userId: true } }),
    ])
    const name = (p: { firstName: string; lastName: string }) => `${p.lastName} ${p.firstName}`
    return NextResponse.json({
      success: true, sent, classes,
      students: students.map(s => ({ id: s.id, name: name(s) })),
      teachers: teachers.map(t => ({ id: t.id, name: name(t), hasAccount: !!t.userId })),
    })
  } catch (err) {
    console.error('[admin/messages GET]', err)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить сообщения' }, { status: 500 })
  }
}

/** POST { to: 'students' | 'teachers' | 'class:<id>' | 'student:<id>' | 'teacher:<id>', title, content } */
export async function POST(req: NextRequest) {
  const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status })
  try {
    const body = await req.json().catch(() => null) as Record<string, unknown> | null
    const str = (key: string, max: number) => typeof body?.[key] === 'string' ? (body[key] as string).trim().slice(0, max) : ''
    const title = str('title', 200), content = str('content', 3000)
    const [kind, id = ''] = str('to', 80).split(':')
    if (!title || !content) return fail('Напишите тему и текст сообщения', 400)

    if (kind === 'teachers' || (kind === 'teacher' && id)) {
      const teacher = id ? await prisma.employee.findUnique({ where: { id }, select: { firstName: true, lastName: true } }) : null
      if (kind === 'teacher' && !teacher) return fail('Учитель не найден', 404)
      const { sent, missed } = await messageTeachers(kind === 'teacher' ? { id } : {}, title, content)
      if (sent === 0) return fail('Сообщение не отправлено: учитель ещё ни разу не входил на сайт', 409)
      await recordSent({ title, content, to: teacher ? `${teacher.lastName} ${teacher.firstName}` : 'Все учителя', count: sent })
      return NextResponse.json({ success: true, sent, missed })
    }

    const label = kind === 'students' ? 'Все ученики'
      : kind === 'class' && id ? await prisma.class.findUnique({ where: { id }, select: { name: true } }).then(c => c && `Класс ${c.name}`)
      : kind === 'student' && id ? await prisma.student.findUnique({ where: { id }, select: { firstName: true, lastName: true } }).then(s => s && `${s.lastName} ${s.firstName}`)
      : null
    if (!label) return fail('Выберите, кому отправить', 400)
    const students = await prisma.student.findMany({
      where: { status: 'active', ...(kind === 'class' ? { classEnrollments: { some: { classId: id, status: 'active' } } } : kind === 'student' ? { id } : {}) }, select: { id: true },
    })
    if (students.length === 0) return fail('Здесь нет учеников', 400)
    const sent = await messageStudents(students.map(s => s.id), title, content)
    await recordSent({ title, content, to: label, count: sent })
    return NextResponse.json({ success: true, sent, missed: 0 })
  } catch (err) {
    console.error('[admin/messages POST]', err)
    return fail('Не удалось отправить сообщение', 500)
  }
}
