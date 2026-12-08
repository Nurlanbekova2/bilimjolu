import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') ?? ''
    const grade  = searchParams.get('grade')  ?? ''
    const status = searchParams.get('status') ?? ''
    const classId = searchParams.get('classId') ?? ''
    const all = searchParams.get('all') === 'true' // Show all students including without class

    const students = await prisma.student.findMany({
      where: {
        ...(status && !all ? { status } : {}), // If 'all', ignore status filter
        ...(classId ? { classEnrollments: { some: { classId, status: 'active' } } } : {}),
        ...(search
          ? {
              OR: [
                { firstName:   { contains: search, mode: 'insensitive' } },
                { lastName:    { contains: search, mode: 'insensitive' } },
                { studentCode: { contains: search, mode: 'insensitive' } },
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
        studentCode: true,
        gender: true,
        status: true,
        birthDate: true,
        admissionDate: true,
        notes: true,
        experiencePoints: true, // XP из отдельного поля
        createdAt: true,
        classEnrollments: {
          where: { status: 'active' },
          take: 1,
          select: { class: { select: { id: true, name: true } } },
        },
      },
    })

    const normalizeGender = (g: string | null): string => {
      if (!g) return ''
      if (g === 'Мужской' || g === 'MALE') return 'male'
      if (g === 'Женский' || g === 'FEMALE') return 'female'
      return g.toLowerCase() === 'male' ? 'male' : g.toLowerCase() === 'female' ? 'female' : g
    }

    const result = students.map((s) => {
      let extra: Record<string, unknown> = {}
      try { extra = JSON.parse(s.notes ?? '{}') } catch { /* noop */ }
      const gradeVal = (extra.grade as string) ?? ''
      if (grade && gradeVal !== grade) return null
      return {
        id: s.id,
        name: `${s.lastName} ${s.firstName}${s.middleName ? ' ' + s.middleName : ''}`,
        firstName: s.firstName,
        lastName: s.lastName,
        middleName: s.middleName,
        studentCode: s.studentCode ?? '',
        grade: gradeVal,
        gender: normalizeGender(s.gender),
        status: s.status,
        birthDate: s.birthDate,
        admissionDate: s.admissionDate,
        studentEmail: (extra.studentEmail as string) ?? '',
        class: s.classEnrollments[0]?.class ?? null,
        className: s.classEnrollments[0]?.class?.name || '',
        xp: s.experiencePoints ?? 0, // XP из поля experiencePoints
        createdAt: s.createdAt,
      }
    }).filter(Boolean)

    return NextResponse.json({ success: true, students: result, total: result.length })
  } catch (err) {
    console.error('[admin/students GET]', err)
    return NextResponse.json({ success: false, students: [], total: 0 }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { id, firstName, lastName, middleName, gender, status } = body as {
      id: string; firstName?: string; lastName?: string; middleName?: string; gender?: string; status?: string
    }
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })

    const updated = await prisma.student.update({
      where: { id },
      data: {
        ...(firstName  ? { firstName }                : {}),
        ...(lastName   ? { lastName }                 : {}),
        ...(middleName !== undefined ? { middleName } : {}),
        ...(gender     !== undefined ? { gender }     : {}),
        ...(status     !== undefined ? { status }     : {}),
      },
    })
    return NextResponse.json({ success: true, id: updated.id })
  } catch (err) {
    console.error('[admin/students PUT]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при обновлении' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    await prisma.student.update({ where: { id }, data: { status: 'inactive' } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/students DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
