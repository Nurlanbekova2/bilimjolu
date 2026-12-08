import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET() {
  try {
    const years = await prisma.academicYear.findMany({
      orderBy: { startDate: 'desc' },
      include: { _count: { select: { classes: true } } },
    })
    return NextResponse.json({ success: true, years })
  } catch (err) {
    console.error('[admin/academic-years GET]', err)
    return NextResponse.json({ success: false, years: [] }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { name, startDate, endDate, isCurrent } = body as {
      name: string; startDate: string; endDate: string; isCurrent?: boolean
    }
    if (!name || !startDate || !endDate) {
      return NextResponse.json({ success: false, message: 'Название и даты обязательны' }, { status: 400 })
    }
    // If setting as current, unset others
    if (isCurrent) {
      await prisma.academicYear.updateMany({ data: { isCurrent: false } })
    }
    const year = await prisma.academicYear.create({
      data: { name, startDate: new Date(startDate), endDate: new Date(endDate), isCurrent: isCurrent ?? false, status: 'active' },
    })
    return NextResponse.json({ success: true, id: year.id })
  } catch (err) {
    console.error('[admin/academic-years POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при создании' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { id, isCurrent, status } = body as { id: string; isCurrent?: boolean; status?: string }
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    if (isCurrent) {
      await prisma.academicYear.updateMany({ data: { isCurrent: false } })
    }
    await prisma.academicYear.update({
      where: { id },
      data: { ...(isCurrent !== undefined ? { isCurrent } : {}), ...(status ? { status } : {}) },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/academic-years PUT]', err)
    return NextResponse.json({ success: false, message: 'Ошибка' }, { status: 500 })
  }
}
