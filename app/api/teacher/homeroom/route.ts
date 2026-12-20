import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { langParam, pickCurrentTerm, requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

const average = (values: number[]) => values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length * 100) / 100 : null
/** Quarter and year grades are results, so they do not count towards the average. */
const numbers = (grades: { numericValue: unknown; gradeType: string }[]) => grades.flatMap(g => g.numericValue === null || g.gradeType === 'term' || g.gradeType === 'year' ? [] : [Number(g.numericValue)])

/** GET — grades, absences, points and progress in the classes this teacher leads (all subjects). */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)
    const classes = await prisma.class.findMany({
      where: { homeroomTeacherId: access.employee.id },
      orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
      include: {
        academicYear: { select: { name: true, startDate: true, academicTerms: { orderBy: { startDate: 'asc' } } } },
        classSubjects: { select: { id: true, subject: { select: { name: true } } } },
        classEnrollments: {
          where: { status: 'active' }, distinct: ['studentId'],
          orderBy: [{ student: { lastName: 'asc' } }, { student: { firstName: 'asc' } }],
          select: { student: { select: { id: true, firstName: true, lastName: true, experiencePoints: true } } },
        },
      },
    })

    const result = await Promise.all(classes.map(async c => {
      const studentIds = c.classEnrollments.map(e => e.student.id)
      const classSubjectIds = c.classSubjects.map(s => s.id)
      const term = pickCurrentTerm(c.academicYear.academicTerms)
      const [grades, marks] = await Promise.all([
        term ? prisma.grade.findMany({
          where: { studentId: { in: studentIds }, classSubjectId: { in: classSubjectIds }, academicTermId: term.id },
          orderBy: { gradedAt: 'asc' }, select: { studentId: true, classSubjectId: true, valueDisplay: true, numericValue: true, gradeType: true },
        }) : Promise.resolve([]),
        prisma.attendance.findMany({
          where: {
            studentId: { in: studentIds }, status: { in: ['absent', 'late', 'excused'] },
            lesson: { classSubjectId: { in: classSubjectIds }, lessonDate: term ? { gte: term.startDate, lte: term.endDate } : { gte: c.academicYear.startDate } },
          },
          orderBy: { lesson: { lessonDate: 'desc' } },
          select: { studentId: true, status: true, lesson: { select: { lessonDate: true, classSubjectId: true } } },
        }),
      ])
      const subjectName = new Map(c.classSubjects.map(s => [s.id, pickText(s.subject.name, lang)]))

      return {
        id: c.id, name: c.name, academicYear: c.academicYear.name, term: term?.name ?? null,
        students: c.classEnrollments.map(({ student }) => {
          const own = grades.filter(g => g.studentId === student.id)
          const missed = marks.filter(m => m.studentId === student.id)
          const countOf = (status: string) => missed.filter(m => m.status === status).length
          return {
            id: student.id, name: `${student.lastName} ${student.firstName}`, xp: student.experiencePoints,
            average: average(numbers(own)),
            absent: countOf('absent'), excused: countOf('excused'), late: countOf('late'),
            subjects: c.classSubjects.flatMap(s => {
              const list = own.filter(g => g.classSubjectId === s.id)
              return list.length ? [{ id: s.id, name: subjectName.get(s.id) ?? '', grades: list.filter(g => g.gradeType !== 'term' && g.gradeType !== 'year').map(g => g.valueDisplay), final: list.findLast(g => g.gradeType === 'term')?.valueDisplay ?? null, average: average(numbers(list)) }] : []
            }),
            missed: missed.slice(0, 30).map(m => ({ date: m.lesson.lessonDate.toISOString().slice(0, 10), subject: subjectName.get(m.lesson.classSubjectId) ?? '', status: m.status })),
          }
        }),
      }
    }))
    return NextResponse.json({ success: true, classes: result })
  } catch (error) {
    console.error('[teacher/homeroom GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить данные класса' }, { status: 500 })
  }
}
