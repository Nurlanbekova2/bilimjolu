import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { materialLinks } from '@/lib/material-links'
import { getCurrentStudent } from '@/lib/student'

export const dynamic = 'force-dynamic'

/** GET — lesson topics and study materials of the student's class. */
export async function GET(request: NextRequest) {
  try {
    const me = await getCurrentStudent()
    if (me.status === 'unauthenticated') return NextResponse.json({ success: false, reason: 'unauthenticated' }, { status: 401 })
    if (me.status === 'not-student') return NextResponse.json({ success: true, reason: 'not-student', lessons: [], materials: [] })
    if (!me.class) return NextResponse.json({ success: true, reason: 'no-class', lessons: [], materials: [] })
    const lang = new URL(request.url).searchParams.get('lang') ?? 'ru'
    const where = { classSubject: { classId: me.class.id } }
    const classSubject = { select: { subject: { select: { name: true } } } } as const

    const [lessons, materials] = await Promise.all([
      prisma.lesson.findMany({
        where: { ...where, topic: { not: null } }, orderBy: [{ lessonDate: 'desc' }, { startTime: 'desc' }], take: 100,
        include: { classSubject, attendance: { where: { studentId: me.student.id }, select: { status: true } } },
      }),
      prisma.learningMaterial.findMany({ where, orderBy: { createdAt: 'desc' }, take: 100, select: { id: true, title: true, description: true, materialType: true, createdAt: true, classSubject } }),
    ])
    const links = await materialLinks(materials)
    return NextResponse.json({
      success: true,
      lessons: lessons.map(l => ({
        id: l.id, date: l.lessonDate.toISOString().slice(0, 10), topic: l.topic, homework: l.homeworkSummary,
        subject: pickText(l.classSubject.subject.name, lang), attendance: l.attendance[0]?.status ?? null,
      })),
      materials: materials.map(m => ({
        id: m.id, title: m.title, description: m.description, type: m.materialType,
        url: links.get(m.id) ?? null,
        subject: pickText(m.classSubject?.subject.name, lang), createdAt: m.createdAt.toISOString(),
      })),
    })
  } catch (error) {
    console.error('[student/lessons GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить уроки' }, { status: 500 })
  }
}
