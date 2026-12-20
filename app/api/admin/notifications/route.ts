import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'

export const dynamic = 'force-dynamic'

/** GET — what is new for the director: applications waiting for a decision and absences of the last 7 days. */
export async function GET() {
  try {
    const weekAgo = new Date(Date.now() - 7 * 86_400_000)
    const [students, teachers, absences] = await Promise.all([
      prisma.student.findMany({ where: { status: 'pending' }, orderBy: { createdAt: 'desc' }, take: 20, select: { id: true, firstName: true, lastName: true, createdAt: true } }),
      prisma.employee.findMany({ where: { isTeacher: true, status: 'pending' }, orderBy: { createdAt: 'desc' }, take: 20, select: { id: true, firstName: true, lastName: true, createdAt: true } }),
      prisma.attendance.findMany({
        where: { status: 'absent', createdAt: { gte: weekAgo } }, orderBy: { createdAt: 'desc' }, take: 20,
        select: {
          id: true, createdAt: true, student: { select: { firstName: true, lastName: true } },
          lesson: { select: { classSubject: { select: { class: { select: { name: true } }, subject: { select: { name: true } } } } } },
        },
      }),
    ])
    const name = (p: { firstName: string; lastName: string }) => `${p.lastName} ${p.firstName}`
    const items = [
      ...students.map(s => ({ id: `s:${s.id}`, title: 'Заявка ученика', text: name(s), at: s.createdAt.toISOString(), href: '/admin/admissions' })),
      ...teachers.map(t => ({ id: `t:${t.id}`, title: 'Заявка учителя', text: name(t), at: t.createdAt.toISOString(), href: '/admin/teachers' })),
      ...absences.map(a => ({
        id: `a:${a.id}`, title: 'НБ', text: `${name(a.student)} · ${a.lesson.classSubject.class.name}, ${pickText(a.lesson.classSubject.subject.name)}`, at: a.createdAt.toISOString(), href: '/admin/attendance',
      })),
    ].sort((a, b) => b.at.localeCompare(a.at))
    return NextResponse.json({ success: true, items })
  } catch (err) {
    console.error('[admin/notifications GET]', err)
    return NextResponse.json({ success: false, items: [] }, { status: 500 })
  }
}
