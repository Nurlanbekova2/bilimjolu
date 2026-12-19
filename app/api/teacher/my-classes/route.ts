import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { langParam, requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

function fullName(p: { lastName: string; firstName: string; middleName?: string | null }) {
  return [p.lastName, p.firstName, p.middleName].filter(Boolean).join(' ')
}

/**
 * GET /api/teacher/my-classes
 * Every class the teacher leads (homeroom) or teaches, with its students and
 * subjects. Subject names are localized strings (never raw JSON objects).
 */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)
    const teacherId = access.employee.id

    const [teacher, classes] = await Promise.all([
      prisma.employee.findUnique({ where: { id: teacherId }, select: { firstName: true, lastName: true, middleName: true } }),
      prisma.class.findMany({
        where: { OR: [{ homeroomTeacherId: teacherId }, { classSubjects: { some: { teacherId } } }] },
        orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
        include: {
          academicYear: { select: { name: true } },
          homeroomTeacher: { select: { firstName: true, lastName: true, middleName: true } },
          classEnrollments: {
            where: { status: 'active' },
            orderBy: [{ student: { lastName: 'asc' } }, { student: { firstName: 'asc' } }],
            include: { student: { select: { id: true, firstName: true, lastName: true, middleName: true, studentCode: true } } },
          },
          classSubjects: {
            include: {
              subject: { select: { name: true } },
              teacher: { select: { id: true, firstName: true, lastName: true, middleName: true } },
            },
          },
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      teacher: { id: teacherId, name: teacher ? fullName(teacher) : '' },
      classes: classes.map(c => ({
        id: c.id,
        name: c.name,
        gradeLevel: c.gradeLevel,
        academicYear: c.academicYear.name,
        isHomeroom: c.homeroomTeacherId === teacherId,
        homeroomTeacher: c.homeroomTeacher ? fullName(c.homeroomTeacher) : null,
        mySubjects: c.classSubjects.filter(cs => cs.teacherId === teacherId).map(cs => pickText(cs.subject.name, lang)),
        subjects: c.classSubjects.map(cs => ({
          id: cs.id,
          name: pickText(cs.subject.name, lang),
          teacherName: cs.teacher ? fullName(cs.teacher) : '—',
          isMine: cs.teacherId === teacherId,
        })),
        students: c.classEnrollments.map(e => ({
          id: e.student.id,
          name: fullName(e.student),
          studentCode: e.student.studentCode,
        })),
      })),
    })
  } catch (error) {
    console.error('[teacher/my-classes GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить классы' }, { status: 500 })
  }
}
