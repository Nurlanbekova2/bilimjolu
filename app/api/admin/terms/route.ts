import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
/** GET /api/admin/terms?academicYearId= — учебные четверти */
export async function GET(req: NextRequest) {
  try {
    const academicYearId = req.nextUrl.searchParams.get('academicYearId')
    const terms = await prisma.academicTerm.findMany({
      where: academicYearId ? { academicYearId } : {},
      orderBy: [{ startDate: 'asc' }, { orderIndex: 'asc' }],
      include: { academicYear: { select: { id: true, name: true } }, _count: { select: { grades: true } } },
    })
    return NextResponse.json({
      success: true,
      terms: terms.map((t) => ({
        id: t.id, name: t.name, orderIndex: t.orderIndex,
        startDate: t.startDate, endDate: t.endDate,
        academicYear: t.academicYear, gradeCount: t._count.grades,
      })),
    })
  } catch (err) {
    console.error('[admin/terms GET]', err)
    return NextResponse.json({ success: false, terms: [] }, { status: 500 })
  }
}

/** POST { academicYearId, name, startDate, endDate } */
export async function POST(req: NextRequest) {
  try {
    const { academicYearId, name, startDate, endDate } = await req.json() as Record<string, string>
    if (!academicYearId || !name?.trim() || !startDate || !endDate) {
      return NextResponse.json({ success: false, message: 'Заполните все поля' }, { status: 400 })
    }
    const start = new Date(startDate), end = new Date(endDate)
    if (isNaN(+start) || isNaN(+end) || end < start) {
      return NextResponse.json({ success: false, message: 'Неверные даты' }, { status: 400 })
    }
    const count = await prisma.academicTerm.count({ where: { academicYearId } })
    const term = await prisma.academicTerm.create({
      data: { academicYearId, name: name.trim().slice(0, 64), orderIndex: count + 1, startDate: start, endDate: end },
    })
    return NextResponse.json({ success: true, id: term.id })
  } catch (err) {
    console.error('[admin/terms POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при создании' }, { status: 500 })
  }
}

/** DELETE ?id= (удаляет и оценки этой четверти) */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    await prisma.academicTerm.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/terms DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
