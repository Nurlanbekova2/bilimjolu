import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/teacher/dashboard
 * Returns aggregated stats + recent data for the teacher dashboard.
 * Requires teacher role and approved status.
 */
export async function GET() {
  try {
    // Check authentication
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user has teacher role
    const userRoles = await prisma.userRole.findMany({
      where: { userId: session.user.id },
      include: { role: true }
    })

    const isTeacher = userRoles.some(ur => ur.role.code === 'teacher')
    
    if (!isTeacher) {
      return NextResponse.json(
        { success: false, error: 'Access denied. Teacher role required.' },
        { status: 403 }
      )
    }

    // Check if teacher profile exists and is approved
    const employee = await prisma.employee.findUnique({
      where: { userId: session.user.id },
      select: { 
        id: true, 
        isTeacher: true, 
        status: true,
        firstName: true,
        lastName: true
      }
    })

    if (!employee || !employee.isTeacher) {
      return NextResponse.json(
        { success: false, error: 'Teacher profile not found.' },
        { status: 404 }
      )
    }

    // Check approval status
    const isApproved = employee.status === 'active'
    
    if (!isApproved) {
      return NextResponse.json({
        success: false,
        error: 'pending_approval',
        message: 'Ваш профиль учителя ожидает одобрения администратора.',
        teacher: {
          name: `${employee.lastName} ${employee.firstName}`,
          status: employee.status
        }
      }, { status: 403 })
    }
    // ── Counts ────────────────────────────────────────────────
    const [
      teacherCount,
      studentCount,
      classCount,
      assignmentCount,
      announcementPosts,
      newsPosts,
      eventPosts,
      recentClasses,
      recentAssignments,
    ] = await Promise.all([
      prisma.employee.count({ where: { isTeacher: true, status: 'active' } }),
      prisma.student.count({ where: { status: 'active' } }),
      prisma.classSubject.findMany({ where: { teacherId: employee.id }, distinct: ['classId'], select: { classId: true } }),
      prisma.assignment.count({ where: { teacherId: employee.id, isPublished: true } }),
      // announcements
      prisma.cmsPost.findMany({
        where: { postType: 'announcement', publishedAt: { not: null } },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
        take: 4,
        select: { id: true, title: true, body: true, isFeatured: true, publishedAt: true },
      }),
      // news
      prisma.cmsPost.findMany({
        where: { postType: 'news', publishedAt: { not: null } },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
        take: 3,
        select: { id: true, title: true, body: true, isFeatured: true, publishedAt: true },
      }),
      // events
      prisma.cmsPost.findMany({
        where: { postType: 'event', publishedAt: { not: null } },
        orderBy: [{ publishedAt: 'desc' }],
        take: 3,
        select: { id: true, title: true, body: true, isFeatured: true, publishedAt: true },
      }),
      // recent classes
      prisma.class.findMany({
        where: { OR: [{ homeroomTeacherId: employee.id }, { classSubjects: { some: { teacherId: employee.id } } }] },
        orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
        take: 6,
        include: {
          homeroomTeacher: { select: { firstName: true, lastName: true } },
          _count: { select: { classEnrollments: true } },
        },
      }),
      // recent published assignments
      prisma.assignment.findMany({
        where: { teacherId: employee.id, isPublished: true },
        orderBy: { dueAt: 'desc' },
        take: 5,
        include: {
          classSubject: {
            include: {
              subject: { select: { name: true } },
              class:   { select: { name: true } },
            },
          },
          teacher: { select: { firstName: true, lastName: true } },
          _count:  { select: { submissions: true } },
        },
      }),
    ])

    const localTitle = (v: unknown): string => {
      if (!v) return ''
      if (typeof v === 'string') return v
      return (v as Record<string, string>).ru ?? ''
    }

    return NextResponse.json({
      success: true,
      stats: { teacherCount, studentCount, classCount: classCount.length, assignmentCount },
      announcements: announcementPosts.map(p => ({
        id: p.id,
        title: localTitle(p.title),
        body: localTitle(p.body),
        isFeatured: p.isFeatured,
        publishedAt: p.publishedAt,
      })),
      news: newsPosts.map(p => ({
        id: p.id,
        title: localTitle(p.title),
        body: localTitle(p.body),
        isFeatured: p.isFeatured,
        publishedAt: p.publishedAt,
      })),
      events: eventPosts.map(p => ({
        id: p.id,
        title: localTitle(p.title),
        body: localTitle(p.body),
        publishedAt: p.publishedAt,
      })),
      classes: recentClasses.map(c => ({
        id: c.id,
        name: c.name,
        gradeLevel: c.gradeLevel,
        studentCount: c._count.classEnrollments,
        homeroomTeacher: c.homeroomTeacher
          ? `${c.homeroomTeacher.lastName} ${c.homeroomTeacher.firstName}`
          : null,
      })),
      assignments: recentAssignments.map(a => ({
        id: a.id,
        title: a.title,
        dueAt: a.dueAt,
        className: a.classSubject.class.name,
        subject: localTitle(a.classSubject.subject.name),
        teacher: `${a.teacher.lastName} ${a.teacher.firstName}`,
        submissionCount: a._count.submissions,
        maxScore: a.maxScore ? Number(a.maxScore) : null,
      })),
    })
  } catch (err) {
    console.error('[api/teacher/dashboard]', err)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
