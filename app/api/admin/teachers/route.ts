import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') ?? ''

    const teachers = await prisma.employee.findMany({
      where: {
        isTeacher: true,
        ...(search
          ? {
              OR: [
                { firstName:    { contains: search, mode: 'insensitive' } },
                { lastName:     { contains: search, mode: 'insensitive' } },
                { positionTitle:{ contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        middleName: true,
        positionTitle: true,
        department: true,
        status: true,
        hireDate: true,
        address: true,
        createdAt: true,
      },
    })

    const result = teachers.map((t) => {
      let extra: Record<string, unknown> = {}
      try { extra = JSON.parse(t.address ?? '{}') } catch { /* noop */ }
      return {
        id: t.id,
        name: `${t.lastName} ${t.firstName}${t.middleName ? ' ' + t.middleName : ''}`,
        subject: t.positionTitle ?? '',
        department: t.department ?? '',
        status: t.status,
        hireDate: t.hireDate,
        experienceYears: (extra.experienceYears as number) ?? 0,
        category: (extra.category as string) ?? '',
        teachingClass: (extra.teachingClass as string) ?? '',
        phone: (extra.phone as string) ?? '',
        email: (extra.email as string) ?? '',
        createdAt: t.createdAt,
      }
    })

    return NextResponse.json({ success: true, teachers: result, total: result.length })
  } catch (err) {
    console.error('[admin/teachers GET]', err)
    return NextResponse.json({ success: false, teachers: [], total: 0 }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { id, status } = body as { id: string; status: string }
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    if (!['active', 'inactive'].includes(status)) return NextResponse.json({ success: false, message: 'Недопустимый статус' }, { status: 400 })
    await prisma.employee.update({ where: { id }, data: { status } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/teachers PUT]', err)
    return NextResponse.json({ success: false, message: 'Ошибка' }, { status: 500 })
  }
}
