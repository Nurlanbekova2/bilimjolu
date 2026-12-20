import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { todayDate } from '@/lib/content'
import { activateStudent } from '@/lib/student-activate'

export const dynamic = 'force-dynamic'

/**
 * Applications come from the public form /register/student: each one is a Student with
 * status "pending". While it is being considered, notes.stage says how far it got.
 */
const STAGES = ['new', 'reviewing', 'interview'] as const
type Stage = (typeof STAGES)[number]
const FROM_FORM = { OR: [{ status: 'pending' }, { notes: { contains: '"application":true' } }] }

function parseNotes(notes: string | null): Record<string, unknown> {
  try { const v = JSON.parse(notes ?? '{}'); return v && typeof v === 'object' ? v : {} } catch { return {} }
}

/** GET — every application; the page filters them itself. */
export async function GET() {
  try {
    const rows = await prisma.student.findMany({
      where: FROM_FORM, orderBy: { createdAt: 'desc' }, take: 1000,
      select: {
        id: true, firstName: true, lastName: true, middleName: true, gender: true, status: true, studentCode: true, notes: true, createdAt: true,
        classEnrollments: { where: { status: 'active' }, take: 1, select: { class: { select: { id: true, name: true } } } },
      },
    })
    const text = (v: unknown) => typeof v === 'string' ? v : ''
    const applications = rows.map(s => {
      const extra = parseNotes(s.notes)
      const stage = STAGES.includes(extra.stage as Stage) ? extra.stage as Stage : 'new'
      return {
        id: s.id, studentName: [s.lastName, s.firstName, s.middleName].filter(Boolean).join(' '),
        gender: s.gender, grade: text(extra.grade), birthYear: text(extra.birthYear), email: text(extra.studentEmail), parentPhone: text(extra.parentPhone),
        status: s.status === 'active' ? 'approved' : s.status === 'inactive' ? 'rejected' : stage,
        studentCode: s.studentCode, createdAt: s.createdAt.toISOString(), class: s.classEnrollments[0]?.class ?? null,
      }
    })
    return NextResponse.json({ success: true, applications })
  } catch (err) {
    console.error('[admin/admissions GET]', err)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить заявки', applications: [] }, { status: 500 })
  }
}

/** PUT { id, status, classId? } — move an application on; approving gives a student code and, if chosen, a class. */
export async function PUT(req: NextRequest) {
  const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status })
  try {
    const body = await req.json().catch(() => null) as Record<string, unknown> | null
    const id = typeof body?.id === 'string' ? body.id : '', status = typeof body?.status === 'string' ? body.status : ''
    const classId = typeof body?.classId === 'string' ? body.classId : ''
    if (!id || ![...STAGES, 'approved', 'rejected'].includes(status as Stage)) return fail('Некорректный запрос', 400)
    const student = await prisma.student.findFirst({ where: { id, ...FROM_FORM }, select: { status: true, notes: true } })
    if (!student) return fail('Заявка не найдена', 404)
    if (student.status === 'active') return fail('Ученик уже принят. Изменить его данные можно в разделе «Ученики».', 409)
    const cls = classId ? await prisma.class.findUnique({ where: { id: classId }, select: { id: true, academicYearId: true } }) : null
    if (classId && !cls) return fail('Класс не найден', 404)

    // "application" keeps the request in this list after it has been decided.
    const extra: Record<string, unknown> = { ...parseNotes(student.notes), application: true }
    if (STAGES.includes(status as Stage)) extra.stage = status
    await prisma.student.update({
      where: { id }, data: { notes: JSON.stringify(extra), ...(status === 'approved' ? {} : { status: status === 'rejected' ? 'inactive' : 'pending' }) }, select: { id: true },
    })
    if (status !== 'approved') return NextResponse.json({ success: true })

    const studentCode = await activateStudent(id)
    if (!studentCode) return fail('Не удалось создать уникальный код ученика', 409)
    if (cls && !await prisma.classEnrollment.findFirst({ where: { studentId: id, status: 'active' }, select: { id: true } })) {
      await prisma.classEnrollment.create({ data: { studentId: id, classId: cls.id, academicYearId: cls.academicYearId, enrolledAt: todayDate() }, select: { id: true } })
    }
    return NextResponse.json({ success: true, studentCode })
  } catch (err) {
    console.error('[admin/admissions PUT]', err)
    return fail('Не удалось сохранить', 500)
  }
}
