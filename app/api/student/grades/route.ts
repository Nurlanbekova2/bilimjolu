import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentStudent } from '@/lib/student'

/** GET ?termId= — оценки текущего ученика по предметам; без termId — все четверти */
export async function GET(req: NextRequest) {
  try {
    const me = await getCurrentStudent()
    if (me.status === 'unauthenticated') return NextResponse.json({ success: false, reason: 'unauthenticated' }, { status: 401 })
    if (me.status === 'not-student') return NextResponse.json({ success: true, reason: 'not-student', terms: [], subjects: [] })

    const termId = req.nextUrl.searchParams.get('termId') || undefined
    const studentId = me.student.id
    const cls = me.class

    const [terms, grades] = await Promise.all([
      prisma.academicTerm.findMany({
        where: cls ? { academicYearId: cls.academicYearId } : { grades: { some: { studentId } } },
        orderBy: [{ startDate: 'asc' }, { orderIndex: 'asc' }],
        select: { id: true, name: true, startDate: true, endDate: true },
      }),
      prisma.grade.findMany({
        where: { studentId, ...(termId ? { academicTermId: termId } : {}) },
        orderBy: { gradedAt: 'desc' },
        include: { classSubject: { include: { subject: { select: { id: true, code: true, name: true } } } } },
      }),
    ])

    const bySubject = new Map<string, {
      code: string; name: unknown
      grades: { id: string; value: string; numeric: number | null; type: string; date: Date; comment: string | null }[]
    }>()
    for (const g of grades) {
      const s = g.classSubject.subject
      if (!bySubject.has(s.id)) bySubject.set(s.id, { code: s.code, name: s.name, grades: [] })
      bySubject.get(s.id)!.grades.push({
        id: g.id, value: g.valueDisplay, numeric: g.numericValue == null ? null : Number(g.numericValue),
        type: g.gradeType, date: g.gradedAt, comment: g.comment,
      })
    }

    const subjects = [...bySubject.entries()].map(([id, s]) => {
      const nums = s.grades.map((g) => g.numeric).filter((n): n is number => n != null)
      const average = nums.length ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100 : null
      return { id, ...s, average }
    })

    const today = new Date()
    const currentTerm = terms.find((t) => t.startDate <= today && today <= t.endDate) ?? null

    return NextResponse.json({
      success: true,
      className: cls?.name ?? null,
      terms,
      currentTermId: currentTerm?.id ?? null,
      subjects,
    })
  } catch (err) {
    console.error('[student/grades GET]', err)
    return NextResponse.json({ success: false, terms: [], subjects: [] }, { status: 500 })
  }
}
