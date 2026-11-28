import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const studentId    = searchParams.get('studentId')
    const classId      = searchParams.get('classId')
    const termId       = searchParams.get('termId')

    const grades = await prisma.grade.findMany({
      where: {
        ...(studentId ? { studentId } : {}),
        ...(termId    ? { academicTermId: termId } : {}),
        ...(classId   ? { classSubject: { classId } } : {}),
      },
      orderBy: { gradedAt: 'desc' },
      include: {
        student:     { select: { id: true, firstName: true, lastName: true, studentCode: true } },
        classSubject: {
          include: {
            subject: { select: { name: true, code: true } },
            class:   { select: { id: true, name: true } },
          },
        },
        academicTerm: { select: { id: true, name: true } },
      },
      take: 500,
    })

    const result = grades.map((g) => ({
      id: g.id,
      gradeType: g.gradeType,
      valueDisplay: g.valueDisplay,
      numericValue: g.numericValue ? Number(g.numericValue) : null,
      weight: Number(g.weight),
      comment: g.comment,
      createdAt: g.gradedAt,
      student: { id: g.student.id, name: `${g.student.lastName} ${g.student.firstName}`, studentCode: g.student.studentCode ?? '' },
      subject: typeof g.classSubject.subject.name === 'object'
        ? ((g.classSubject.subject.name as Record<string, string>).ru ?? '')
        : String(g.classSubject.subject.name),
      class: g.classSubject.class,
      term: g.academicTerm,
    }))

    return NextResponse.json({ success: true, grades: result, total: result.length })
  } catch (err) {
    console.error('[admin/grades GET]', err)
    return NextResponse.json({ success: false, grades: [], total: 0 }, { status: 500 })
  }
}
