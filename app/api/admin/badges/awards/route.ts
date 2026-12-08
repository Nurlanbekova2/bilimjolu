import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
/** GET ?badgeId= — кому выдан значок */
export async function GET(req: NextRequest) {
  try {
    const badgeId = req.nextUrl.searchParams.get('badgeId')
    if (!badgeId) return NextResponse.json({ success: true, awards: [] })
    const awards = await prisma.studentBadge.findMany({
      where: { badgeId },
      orderBy: { awardedAt: 'desc' },
      include: { student: { select: { id: true, firstName: true, lastName: true, studentCode: true } } },
    })
    return NextResponse.json({
      success: true,
      awards: awards.map((a) => ({
        id: a.id, awardedAt: a.awardedAt, note: a.note,
        student: { id: a.student.id, name: `${a.student.lastName} ${a.student.firstName}`, studentCode: a.student.studentCode ?? '' },
      })),
    })
  } catch (err) {
    console.error('[admin/badges/awards GET]', err)
    return NextResponse.json({ success: false, awards: [] }, { status: 500 })
  }
}

/** POST { badgeId, studentId, note? } — выдать значок */
export async function POST(req: NextRequest) {
  try {
    const { badgeId, studentId, note } = await req.json() as Record<string, string>
    if (!badgeId || !studentId) {
      return NextResponse.json({ success: false, message: 'Выберите ученика' }, { status: 400 })
    }
    await prisma.studentBadge.upsert({
      where: { studentId_badgeId: { studentId, badgeId } },
      update: { note: note?.trim() || null },
      create: { studentId, badgeId, note: note?.trim() ? note.trim().slice(0, 300) : null },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/badges/awards POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при сохранении' }, { status: 500 })
  }
}

/** DELETE ?badgeId=&studentId= — забрать значок */
export async function DELETE(req: NextRequest) {
  try {
    const badgeId = req.nextUrl.searchParams.get('badgeId')
    const studentId = req.nextUrl.searchParams.get('studentId')
    if (!badgeId || !studentId) return NextResponse.json({ success: false, message: 'Неверный запрос' }, { status: 400 })
    await prisma.studentBadge.deleteMany({ where: { badgeId, studentId } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/badges/awards DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
