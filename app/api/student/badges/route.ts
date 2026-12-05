import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentStudent } from '@/lib/student'

/** GET — все активные значки; earned = выдан ли текущему ученику */
export async function GET() {
  try {
    const me = await getCurrentStudent()
    const studentId = me.status === 'ok' ? me.student.id : null

    const badges = await prisma.badge.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: studentId ? { awards: { where: { studentId }, select: { awardedAt: true, note: true } } } : undefined,
    })

    return NextResponse.json({
      success: true,
      badges: badges.map((b) => {
        const award = 'awards' in b ? (b.awards as { awardedAt: Date; note: string | null }[])[0] : undefined
        return {
          id: b.id, name: b.name, description: b.description, icon: b.icon, color: b.color,
          earned: !!award, awardedAt: award?.awardedAt ?? null, note: award?.note ?? null,
        }
      }),
    })
  } catch (err) {
    console.error('[student/badges GET]', err)
    return NextResponse.json({ success: false, badges: [] }, { status: 500 })
  }
}
