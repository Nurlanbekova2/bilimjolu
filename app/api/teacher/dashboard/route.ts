import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/teacher/dashboard
 * Returns aggregated stats + recent data for the teacher dashboard.
 * No auth guard yet — relies on the teacher knowing their own email
 * stored in employee.address JSON blob.
 */
export async function GET() {
  try {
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
      prisma.class.count(),
      prisma.assignment.count({ where: { isPublished: true } }),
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
        orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
        take: 6,
        include: {
          homeroomTeacher: { select: { firstName: true, lastName: true } },
          _count: { select: { classEnrollments: true } },
        },
      }),
      // recent published assignments
      prisma.assignment.findMany({
        where: { isPublished: true },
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
      stats: { teacherCount, studentCount, classCount, assignmentCount },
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
