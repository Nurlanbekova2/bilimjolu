import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { SUBJECT_CONTENT } from '@/lib/subject-content'
import { hasStudentRole } from '@/lib/student'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ success: false, message: 'Требуется вход' }, { status: 401 })
  if (!await hasStudentRole(session.user.id)) return NextResponse.json({ success: false, message: 'Доступ только для ученика' }, { status: 403 })

  try {
    const body = await request.json() as { subjectCode?: unknown; answers?: unknown }
    const subjectCode = typeof body.subjectCode === 'string' ? body.subjectCode : ''
    const answers = body.answers
    const questions = SUBJECT_CONTENT[subjectCode]?.questions
    if (!questions || !Array.isArray(answers) || answers.length !== questions.length || !answers.every((answer, index) => Number.isInteger(answer) && answer >= 0 && answer < questions[index].options.length)) {
      return NextResponse.json({ success: false, message: 'Ответы теста некорректны' }, { status: 400 })
    }
    const xp = Math.min(100, Math.round(questions.reduce((sum, question, index) => sum + (answers[index] === question.correct ? question.points : 0), 0)))
    const student = await prisma.student.findUnique({ where: { userId: session.user.id }, select: { id: true, notes: true } })
    if (!student) return NextResponse.json({ success: false, message: 'Профиль ученика не найден' }, { status: 404 })

    const result = await prisma.$transaction(async tx => {
      const current = await tx.student.findUnique({ where: { id: student.id }, select: { notes: true, experiencePoints: true } })
      if (!current) throw new Error('Student profile not found')
      let notes: Record<string, unknown> = {}
      try { notes = JSON.parse(current.notes ?? '{}') as Record<string, unknown> } catch { /* keep other features usable */ }
      const awards = (notes.quizAwards && typeof notes.quizAwards === 'object' ? notes.quizAwards : {}) as Record<string, number>
      if (Object.prototype.hasOwnProperty.call(awards, subjectCode)) return { xp: current.experiencePoints, earned: awards[subjectCode] ?? 0, alreadyAwarded: true }
      awards[subjectCode] = xp
      notes.quizAwards = awards
      const updated = await tx.student.update({ where: { id: student.id }, data: { experiencePoints: { increment: xp }, notes: JSON.stringify(notes) }, select: { experiencePoints: true } })
      return { xp: updated.experiencePoints, earned: xp, alreadyAwarded: false }
    }, { isolationLevel: 'Serializable' })
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    console.error('[student/quizzes/complete]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить результат теста' }, { status: 500 })
  }
}
