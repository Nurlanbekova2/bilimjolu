import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/teacher/my-classes
 * Получить класс где учитель является классным руководителем + все ученики
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const role = await prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } })
    if (!role) return NextResponse.json({ success: false, error: 'Teacher role required' }, { status: 403 })

    // Находим учителя (ищем в таблице Employee по userId)
    const teacher = await prisma.employee.findUnique({
      where: { userId: session.user.id },
      select: { 
        id: true, 
        firstName: true,
        lastName: true,
        middleName: true
      }
    })

    if (!teacher) {
      return NextResponse.json({ success: false, error: 'Teacher not found' }, { status: 404 })
    }
    if (!await prisma.employee.findFirst({ where: { id: teacher.id, isTeacher: true, status: 'active' }, select: { id: true } })) {
      return NextResponse.json({ success: false, error: 'Teacher approval required' }, { status: 403 })
    }

    const teacherName = `${teacher.lastName} ${teacher.firstName}${teacher.middleName ? ' ' + teacher.middleName : ''}`

    // Находим класс где этот учитель - классный руководитель
    const homeroomClass = await prisma.class.findFirst({
      where: {
        homeroomTeacherId: teacher.id
      },
      include: {
        academicYear: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true
          }
        },
        classEnrollments: {
          where: {
            status: 'active'
          },
          include: {
            student: {
              select: {
                id: true,
                userId: true,
                studentCode: true,
                lastName: true,
                firstName: true,
                middleName: true,
                birthDate: true,
                gender: true
              }
            }
          },
          orderBy: {
            student: {
              lastName: 'asc'
            }
          }
        },
        classSubjects: {
          include: {
            subject: {
              select: {
                id: true,
                name: true
              }
            },
            teacher: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                middleName: true
              }
            }
          }
        }
      }
    })

    // Также получаем предметы которые ведет этот учитель (даже если не классный руководитель)
    const teacherSubjects = await prisma.classSubject.findMany({
      where: {
        teacherId: teacher.id
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            gradeLevel: true
          }
        },
        subject: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      teacher: {
        id: teacher.id,
        name: teacherName
      },
      homeroomClass: homeroomClass ? {
        id: homeroomClass.id,
        name: homeroomClass.name,
        gradeLevel: homeroomClass.gradeLevel,
        academicYear: homeroomClass.academicYear,
        students: homeroomClass.classEnrollments.map(enrollment => {
          const s = enrollment.student
          const studentName = `${s.lastName} ${s.firstName}${s.middleName ? ' ' + s.middleName : ''}`
          return {
            id: s.id,
            userId: s.userId,
            name: studentName,
            studentCode: s.studentCode,
            birthDate: s.birthDate,
            gender: s.gender,
            enrolledAt: enrollment.enrolledAt
          }
        }),
        subjects: homeroomClass.classSubjects.map(cs => {
          const t = cs.teacher
          const teacherFullName = t ? `${t.lastName} ${t.firstName}${t.middleName ? ' ' + t.middleName : ''}` : 'Не назначен'
          return {
            id: cs.subject.id,
            name: cs.subject.name,
            teacherName: teacherFullName
          }
        })
      } : null,
      teachingSubjects: teacherSubjects.map(ts => ({
        classId: ts.class.id,
        className: ts.class.name,
        subjectId: ts.subject.id,
        subjectName: ts.subject.name
      }))
    })

  } catch (error) {
    console.error('Error fetching teacher classes:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
