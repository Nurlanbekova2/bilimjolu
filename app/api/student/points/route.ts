import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentStudent } from '@/lib/student'

export const dynamic = 'force-dynamic'

/** GET — the student's XP and the points teachers have given them. */
export async function GET() {
  try {
    const me = await getCurrentStudent()
    if (me.status !== 'ok') return NextResponse.json({ success: false, reason: me.status }, { status: me.status === 'unauthenticated' ? 401 : 403 })
    const [student, notes] = await Promise.all([
      prisma.student.findUnique({ where: { id: me.student.id }, select: { experiencePoints: true } }),
      prisma.behaviorNote.findMany({
        where: { studentId: me.student.id, title: { startsWith: '+', endsWith: ' XP' } },
        orderBy: { createdAt: 'desc' }, take: 20, select: { id: true, title: true, description: true, createdAt: true },
      }),
    ])
    return NextResponse.json({
      success: true, xp: student?.experiencePoints ?? 0,
      points: notes.map(n => ({ id: n.id, amount: n.title, reason: n.description, createdAt: n.createdAt.toISOString() })),
    })
  } catch (error) {
    console.error('[student/points GET]', error)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
