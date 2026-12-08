import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') ?? ''
    const isTeacher = searchParams.get('isTeacher')

    const employees = await prisma.employee.findMany({
      where: {
        ...(isTeacher !== null ? { isTeacher: isTeacher === 'true' } : {}),
        ...(search
          ? {
              OR: [
                { firstName:    { contains: search, mode: 'insensitive' } },
                { lastName:     { contains: search, mode: 'insensitive' } },
                { positionTitle:{ contains: search, mode: 'insensitive' } },
                { department:   { contains: search, mode: 'insensitive' } },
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
        isTeacher: true,
        status: true,
        hireDate: true,
        gender: true,
        address: true,
        createdAt: true,
      },
    })

    const result = employees.map((e) => {
      let extra: Record<string, unknown> = {}
      try { extra = JSON.parse(e.address ?? '{}') } catch { /* noop */ }
      return {
        id: e.id,
        name: `${e.lastName} ${e.firstName}${e.middleName ? ' ' + e.middleName : ''}`,
        position: e.positionTitle ?? '',
        department: e.department ?? '',
        isTeacher: e.isTeacher,
        status: e.status,
        hireDate: e.hireDate,
        gender: e.gender ?? '',
        phone: (extra.phone as string) ?? '',
        email: (extra.email as string) ?? '',
        createdAt: e.createdAt,
      }
    })

    return NextResponse.json({ success: true, employees: result, total: result.length })
  } catch (err) {
    console.error('[admin/employees GET]', err)
    return NextResponse.json({ success: false, employees: [], total: 0 }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { firstName, lastName, middleName, positionTitle, department, gender, phone, email } = body as {
      firstName: string; lastName: string; middleName?: string;
      positionTitle?: string; department?: string; gender?: string;
      phone?: string; email?: string
    }
    if (!firstName || !lastName) {
      return NextResponse.json({ success: false, message: 'Имя и фамилия обязательны' }, { status: 400 })
    }
    const emp = await prisma.employee.create({
      data: {
        firstName, lastName,
        middleName: middleName || null,
        positionTitle: positionTitle || null,
        department: department || null,
        gender: gender || null,
        isTeacher: false,
        status: 'active',
        hireDate: new Date(),
        address: JSON.stringify({ phone: phone || '', email: email || '' }),
      },
    })
    return NextResponse.json({ success: true, id: emp.id })
  } catch (err) {
    console.error('[admin/employees POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при создании' }, { status: 500 })
  }
}
