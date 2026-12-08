import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') ?? ''

    const subjects = await prisma.subject.findMany({
      where: search
        ? { OR: [{ code: { contains: search, mode: 'insensitive' } }] }
        : {},
      orderBy: { code: 'asc' },
      include: { _count: { select: { classSubjects: true } } },
    })

    const result = subjects.map((s) => ({
      id: s.id,
      code: s.code,
      name: typeof s.name === 'object' && s.name !== null
        ? ((s.name as Record<string, string>).ru ?? (s.name as Record<string, string>).ky ?? JSON.stringify(s.name))
        : String(s.name),
      isActive: s.isActive,
      classCount: s._count.classSubjects,
    }))

    return NextResponse.json({ success: true, subjects: result, total: result.length })
  } catch (err) {
    console.error('[admin/subjects GET]', err)
    return NextResponse.json({ success: false, subjects: [], total: 0 }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { code, nameRu, nameKy } = body as { code: string; nameRu: string; nameKy?: string }
    if (!code || !nameRu) {
      return NextResponse.json({ success: false, message: 'Код и название (рус) обязательны' }, { status: 400 })
    }
    const existing = await prisma.subject.findUnique({ where: { code } })
    if (existing) return NextResponse.json({ success: false, message: 'Предмет с таким кодом уже существует' }, { status: 409 })

    const subject = await prisma.subject.create({
      data: { code, name: { ru: nameRu, ky: nameKy || nameRu }, isActive: true },
    })
    return NextResponse.json({ success: true, id: subject.id })
  } catch (err) {
    console.error('[admin/subjects POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при создании' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { id, isActive } = body as { id: string; isActive: boolean }
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    await prisma.subject.update({ where: { id }, data: { isActive } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/subjects PUT]', err)
    return NextResponse.json({ success: false, message: 'Ошибка' }, { status: 500 })
  }
}
