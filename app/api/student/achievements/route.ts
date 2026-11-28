import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/student/achievements
 * Returns real stats for the logged-in student:
 * quizCount (quiz attempts submitted), submissionCount (assignments submitted),
 * gradeAvg, streak (days with attendance), rank (by submission count among all students)
 */
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false }, { status: 401 })
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })

    if (!student) {
      // Not a student — return zeroes
      return NextResponse.json({
        success: true,
        quizCount: 0, submissionCount: 0, gradeAvg: 0, streak: 0, rank: 0,
      })
    }

    const sid = student.id

    // 1. Quiz attempts completed
    const quizCount = await prisma.quizAttempt.count({
      where: { studentId: sid, status: 'completed' },
    })

    // 2. Assignment submissions
    const submissionCount = await prisma.submission.count({
      where: { studentId: sid },
    })

    // 3. Average grade (numeric only)
    const gradesAgg = await prisma.grade.aggregate({
      where: { studentId: sid, numericValue: { not: null } },
      _avg: { numericValue: true },
      _count: { numericValue: true },
    })
    const gradeAvg = gradesAgg._avg.numericValue ? Number(gradesAgg._avg.numericValue) : 0
    const gradeCount = gradesAgg._count.numericValue ?? 0

    // 4. Streak — count distinct days present in last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const attendanceRows = await prisma.attendance.findMany({
      where: {
        studentId: sid,
        status: { in: ['present', 'late'] },
        lesson: { lessonDate: { gte: thirtyDaysAgo } },
      },
      include: { lesson: { select: { lessonDate: true } } },
    })
    const distinctDays = new Set(
      attendanceRows.map(a => a.lesson.lessonDate.toISOString().split('T')[0])
    )
    const streak = distinctDays.size

    // 5. Rank — position among all students by total submissions (simple leaderboard)
    const allCounts = await prisma.submission.groupBy({
      by: ['studentId'],
      _count: { studentId: true },
      orderBy: { _count: { studentId: 'desc' } },
    })
    const position = allCounts.findIndex(r => r.studentId === sid)
    const rank = position >= 0 ? position + 1 : allCounts.length + 1

    return NextResponse.json({
      success: true,
      quizCount,
      submissionCount,
      gradeAvg: Math.round(gradeAvg * 10) / 10,
      gradeCount,
      streak,
      rank,
    })
  } catch (err) {
    console.error('[student/achievements GET]', err)
    return NextResponse.json({
      success: true,
      quizCount: 0, submissionCount: 0, gradeAvg: 0, streak: 0, rank: 0,
    })
  }
}
