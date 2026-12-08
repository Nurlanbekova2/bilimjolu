import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') ?? ''

    const parents = await prisma.parent.findMany({
      where: search
        ? {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName:  { contains: search, mode: 'insensitive' } },
              { phone:     { contains: search } },
              { email:     { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
      orderBy: { createdAt: 'desc' },
      include: {
        studentParents: {
          include: {
            student: { select: { id: true, firstName: true, lastName: true, studentCode: true, notes: true } },
          },
        },
      },
    })

    const result = parents.map((p) => ({
      id: p.id,
      name: `${p.lastName} ${p.firstName}${p.middleName ? ' ' + p.middleName : ''}`,
      firstName: p.firstName,
      lastName: p.lastName,
      phone: p.phone ?? '',
      email: p.email ?? '',
      workplace: p.workplace ?? '',
      address: p.address ?? '',
      createdAt: p.createdAt,
      children: p.studentParents.map((sp) => {
        let extra: Record<string, unknown> = {}
        try { extra = JSON.parse(sp.student.notes ?? '{}') } catch { /* noop */ }
        return {
          id: sp.student.id,
          name: `${sp.student.lastName} ${sp.student.firstName}`,
          studentCode: sp.student.studentCode ?? '',
          grade: (extra.grade as string) ?? '',
          relationshipType: sp.relationshipType,
        }
      }),
    }))

    return NextResponse.json({ success: true, parents: result, total: result.length })
  } catch (err) {
    console.error('[admin/parents GET]', err)
    return NextResponse.json({ success: false, parents: [], total: 0 }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { firstName, lastName, middleName, phone, email, workplace, address } = body as {
      firstName: string; lastName: string; middleName?: string;
      phone?: string; email?: string; workplace?: string; address?: string
    }
    if (!firstName || !lastName) {
      return NextResponse.json({ success: false, message: 'Имя и фамилия обязательны' }, { status: 400 })
    }
    const parent = await prisma.parent.create({
      data: { firstName, lastName, middleName: middleName || null, phone: phone || null, email: email || null, workplace: workplace || null, address: address || null },
    })
    return NextResponse.json({ success: true, id: parent.id })
  } catch (err) {
    console.error('[admin/parents POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при создании' }, { status: 500 })
  }
}
