import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const academicYearId = searchParams.get('academicYearId')

    const classes = await prisma.class.findMany({
      where: academicYearId ? { academicYearId } : {},
      orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
      include: {
        academicYear: { select: { id: true, name: true, isCurrent: true } },
        homeroomTeacher: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { classEnrollments: true } },
      },
    })

    const result = classes.map((c) => ({
      id: c.id,
      name: c.name,
      gradeLevel: c.gradeLevel,
      academicYear: c.academicYear,
      homeroomTeacher: c.homeroomTeacher
        ? { id: c.homeroomTeacher.id, name: `${c.homeroomTeacher.lastName} ${c.homeroomTeacher.firstName}` }
        : null,
      studentCount: c._count.classEnrollments,
      maxCapacity: c.maxCapacity,
      languageTrack: c.languageTrack,
    }))

    return NextResponse.json({ success: true, classes: result, total: result.length })
  } catch (err) {
    console.error('[admin/classes GET]', err)
    return NextResponse.json({ success: false, classes: [], total: 0 }, { status: 500 })
  }
}

/** Only an approved teacher can lead a class. */
async function isActiveTeacher(id: string) {
  return !!(await prisma.employee.findFirst({ where: { id, isTeacher: true, status: 'active' }, select: { id: true } }))
}

/** PATCH { id, homeroomTeacherId } — assign a homeroom teacher, or remove it with null. */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json() as { id?: unknown; homeroomTeacherId?: unknown }
    const id = typeof body.id === 'string' ? body.id : ''
    const teacherId = typeof body.homeroomTeacherId === 'string' && body.homeroomTeacherId ? body.homeroomTeacherId : null
    if (!id || body.homeroomTeacherId === undefined) return NextResponse.json({ success: false, message: 'Укажите класс и учителя' }, { status: 400 })
    if (teacherId && !(await isActiveTeacher(teacherId))) {
      return NextResponse.json({ success: false, message: 'Учитель не найден или ещё не одобрен' }, { status: 400 })
    }
    const updated = await prisma.class.updateMany({ where: { id }, data: { homeroomTeacherId: teacherId } })
    if (updated.count !== 1) return NextResponse.json({ success: false, message: 'Класс не найден' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/classes PATCH]', err)
    return NextResponse.json({ success: false, message: 'Не удалось назначить классного руководителя' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { name, gradeLevel, academicYearId, homeroomTeacherId, maxCapacity, languageTrack } = body as {
      name: string; gradeLevel: number; academicYearId: string;
      homeroomTeacherId?: string; maxCapacity?: number; languageTrack?: string
    }
    if (!name || !gradeLevel || !academicYearId) {
      return NextResponse.json({ success: false, message: 'Название, уровень и учебный год обязательны' }, { status: 400 })
    }
    if (homeroomTeacherId && !(await isActiveTeacher(homeroomTeacherId))) {
      return NextResponse.json({ success: false, message: 'Учитель не найден или ещё не одобрен' }, { status: 400 })
    }
    const cls = await prisma.class.create({
      data: {
        name, gradeLevel, academicYearId,
        homeroomTeacherId: homeroomTeacherId || null,
        maxCapacity: maxCapacity || null,
        languageTrack: languageTrack || 'ru',
      },
    })
    return NextResponse.json({ success: true, id: cls.id })
  } catch (err) {
    console.error('[admin/classes POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при создании' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    // Materials outlive their subject and would then count as "whole school", so remove them with the class.
    await prisma.$transaction([
      prisma.learningMaterial.deleteMany({ where: { classSubject: { classId: id } } }),
      prisma.class.delete({ where: { id } }),
    ])
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/classes DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
