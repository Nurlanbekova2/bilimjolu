import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { GRADE_TYPES } from '@/lib/content'

export const dynamic = 'force-dynamic'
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

/**
 * POST { studentId, classId, subjectId, termId, value, gradeType?, comment? }
 * Предмет должен быть в расписании класса (ClassSubject).
 */
export async function POST(req: NextRequest) {
  try {
    const b = await req.json() as Record<string, string>
    console.log('[admin/grades POST] Request body:', b)
    
    const value = String(b.value ?? '').trim()
    const gradeType = (GRADE_TYPES as readonly string[]).includes(b.gradeType) ? b.gradeType : 'current'
    
    if (!b.studentId || !b.classId || !b.subjectId || !b.termId || !value) {
      console.log('[admin/grades POST] Missing required fields:', { studentId: b.studentId, classId: b.classId, subjectId: b.subjectId, termId: b.termId, value })
      return NextResponse.json({ success: false, message: 'Выберите ученика, предмет, четверть и оценку' }, { status: 400 })
    }
    
    if (value.length > 32) {
      return NextResponse.json({ success: false, message: 'Слишком длинное значение оценки' }, { status: 400 })
    }

    // Проверяем существует ли ClassSubject
    const cs = await prisma.classSubject.findFirst({ where: { classId: b.classId, subjectId: b.subjectId } })
    console.log('[admin/grades POST] ClassSubject found:', cs ? 'yes' : 'no')
    
    if (!cs) {
      return NextResponse.json(
        { success: false, message: 'Этого предмета нет у класса. Сначала добавьте его в расписание класса.' },
        { status: 400 }
      )
    }

    const num = Number(value.replace(',', '.'))
    console.log('[admin/grades POST] Creating grade with data:', {
      studentId: b.studentId,
      classSubjectId: cs.id,
      academicTermId: b.termId,
      gradeType,
      valueDisplay: value,
      numericValue: Number.isFinite(num) ? num : null,
    })
    
    const grade = await prisma.grade.create({
      data: {
        studentId: b.studentId,
        classSubjectId: cs.id,
        academicTermId: b.termId,
        gradeType,
        valueDisplay: value,
        numericValue: Number.isFinite(num) ? num : null,
        comment: b.comment?.trim() ? b.comment.trim().slice(0, 500) : null,
      },
    })
    
    console.log('[admin/grades POST] Grade created successfully:', grade.id)
    return NextResponse.json({ success: true, id: grade.id })
  } catch (err) {
    console.error('[admin/grades POST] Error:', err)
    const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка'
    return NextResponse.json({ success: false, message: `Ошибка при сохранении: ${errorMessage}` }, { status: 500 })
  }
}

/** DELETE ?id= */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    await prisma.grade.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/grades DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
