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

/** POST — the director adds an approved teacher. Signing in with this Gmail opens the cabinet. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null) as Record<string, unknown> | null
    const str = (key: string, max = 100) => typeof body?.[key] === 'string' ? (body[key] as string).trim().slice(0, max) : ''
    const firstName = str('firstName'), lastName = str('lastName'), middleName = str('middleName')
    const subject = str('subject', 150), phone = str('phone', 32), email = str('email', 255).toLowerCase()
    if (!firstName || !lastName || !/^[^\s@"\\]+@[^\s@"\\]+\.[^\s@"\\]+$/.test(email)) {
      return NextResponse.json({ success: false, message: 'Укажите фамилию, имя и Gmail учителя' }, { status: 400 })
    }
    const duplicate = await prisma.employee.findFirst({ where: { address: { contains: `"email":${JSON.stringify(email)}` } }, select: { id: true } })
    if (duplicate) return NextResponse.json({ success: false, message: 'Сотрудник с таким email уже есть. Найдите его в списке и одобрите.' }, { status: 409 })
    const teacher = await prisma.employee.create({
      data: {
        firstName, lastName, middleName: middleName || null, positionTitle: subject || null, department: 'Педагогический состав',
        isTeacher: true, status: 'active', hireDate: new Date(),
        address: JSON.stringify({ experienceYears: 0, category: '', phone, email, teachingClass: '' }),
      },
      select: { id: true },
    })
    return NextResponse.json({ success: true, id: teacher.id })
  } catch (err) {
    console.error('[admin/teachers POST]', err)
    return NextResponse.json({ success: false, message: 'Не удалось добавить учителя' }, { status: 500 })
  }
}

/** DELETE ?id= — removes the teacher; one who already has classes, grades or homework is only switched off. */
export async function DELETE(req: NextRequest) {
  try {
    const id = new URL(req.url).searchParams.get('id') ?? ''
    const teacher = await prisma.employee.findFirst({ where: { id, isTeacher: true }, select: { id: true, userId: true } })
    if (!teacher) return NextResponse.json({ success: false, message: 'Учитель не найден' }, { status: 404 })
    const counts = await Promise.all([
      prisma.classSubject.count({ where: { teacherId: id } }),
      prisma.lesson.count({ where: { actualTeacherId: id } }),
      prisma.assignment.count({ where: { teacherId: id } }),
    ])
    const inUse = counts.some(n => n > 0)
    await prisma.$transaction(async tx => {
      if (teacher.userId) await tx.userRole.deleteMany({ where: { userId: teacher.userId, role: { code: 'teacher' } } })
      if (inUse) await tx.employee.update({ where: { id }, data: { status: 'inactive' } })
      else await tx.employee.delete({ where: { id } })
    })
    return NextResponse.json({ success: true, deactivated: inUse })
  } catch (err) {
    console.error('[admin/teachers DELETE]', err)
    return NextResponse.json({ success: false, message: 'Не удалось удалить учителя' }, { status: 500 })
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
