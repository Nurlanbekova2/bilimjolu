import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { homeworkTitle, pickText } from '@/lib/content'
import { getLinkedTeacher } from '@/lib/teacher-profile'
import { langParam, teacherClassIds } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/**
 * GET /api/teacher/dashboard
 * Teacher-specific stats + school announcements, news and events.
 * Pending (not yet approved) teachers get `error: 'pending_approval'`.
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: 'Требуется вход' }, { status: 401 })
    }
    const lang = langParam(request.url)
    const employee = await getLinkedTeacher(session.user.id, session.user.email)
    if (!employee?.isTeacher) {
      return NextResponse.json({ success: false, message: 'Профиль учителя не найден' }, { status: 404 })
    }
    if (employee.status !== 'active') {
      return NextResponse.json({
        success: false,
        error: 'pending_approval',
        message: 'Ваш профиль учителя ожидает одобрения администратора.',
      }, { status: 403 })
    }
    const role = await prisma.userRole.findFirst({ where: { userId: session.user.id, role: { code: 'teacher' } }, select: { id: true } })
    if (!role) return NextResponse.json({ success: false, message: 'Нет роли учителя' }, { status: 403 })

    const classIds = await teacherClassIds(employee.id)
    const weekAgo = new Date(Date.now() - 7 * 86_400_000)
    const postSelect = { id: true, title: true, body: true, isFeatured: true, publishedAt: true } as const
    const published = { not: null, lte: new Date() }

    const [
      profile, studentRows, assignmentCount, gradesThisWeek, toReview,
      announcements, news, events, classes, recentAssignments,
    ] = await Promise.all([
      prisma.employee.findUnique({ where: { id: employee.id }, select: { firstName: true, lastName: true, middleName: true, positionTitle: true } }),
      prisma.classEnrollment.findMany({ where: { classId: { in: classIds }, status: 'active' }, distinct: ['studentId'], select: { studentId: true } }),
      prisma.assignment.count({ where: { teacherId: employee.id, isPublished: true } }),
      prisma.grade.count({ where: { classSubject: { teacherId: employee.id }, gradedAt: { gte: weekAgo } } }),
      prisma.submission.count({ where: { assignment: { teacherId: employee.id }, status: 'submitted' } }),
      prisma.cmsPost.findMany({ where: { postType: 'announcement', publishedAt: published }, orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }], take: 20, select: postSelect }),
      prisma.cmsPost.findMany({ where: { postType: 'news', publishedAt: published }, orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }], take: 20, select: postSelect }),
      prisma.cmsPost.findMany({ where: { postType: 'event', publishedAt: published }, orderBy: [{ publishedAt: 'desc' }], take: 20, select: postSelect }),
      prisma.class.findMany({
        where: { id: { in: classIds } },
        orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
        include: {
          homeroomTeacher: { select: { firstName: true, lastName: true } },
          _count: { select: { classEnrollments: { where: { status: 'active' } } } },
        },
      }),
      prisma.assignment.findMany({
        where: { teacherId: employee.id, isPublished: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          classSubject: { include: { subject: { select: { name: true } }, class: { select: { name: true } } } },
          _count: { select: { submissions: true } },
        },
      }),
    ])

    const mapPost = (p: { id: string; title: unknown; body: unknown; isFeatured: boolean; publishedAt: Date | null }) => ({
      id: p.id,
      title: pickText(p.title, lang),
      body: pickText(p.body, lang),
      isFeatured: p.isFeatured,
      publishedAt: p.publishedAt?.toISOString() ?? null,
    })

    return NextResponse.json({
      success: true,
      teacher: {
        name: profile ? [profile.lastName, profile.firstName, profile.middleName].filter(Boolean).join(' ') : '',
        firstName: profile?.firstName ?? '',
        position: profile?.positionTitle ?? '',
      },
      stats: {
        studentCount: studentRows.length,
        classCount: classIds.length,
        assignmentCount,
        gradesThisWeek,
        toReview,
      },
      announcements: announcements.map(mapPost),
      news: news.map(mapPost),
      events: events.map(mapPost),
      classes: classes.map(c => ({
        id: c.id,
        name: c.name,
        gradeLevel: c.gradeLevel,
        studentCount: c._count.classEnrollments,
        isHomeroom: c.homeroomTeacherId === employee.id,
        homeroomTeacher: c.homeroomTeacher ? `${c.homeroomTeacher.lastName} ${c.homeroomTeacher.firstName}` : null,
      })),
      assignments: recentAssignments.map(a => ({
        id: a.id,
        title: homeworkTitle(a.title, pickText(a.classSubject.subject.name, lang)),
        dueAt: a.dueAt?.toISOString() ?? null,
        className: a.classSubject.class.name,
        subject: pickText(a.classSubject.subject.name, lang),
        submissionCount: a._count.submissions,
      })),
    })
  } catch (err) {
    console.error('[api/teacher/dashboard]', err)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить кабинет' }, { status: 500 })
  }
}
