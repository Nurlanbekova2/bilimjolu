import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { langParam, requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'
const TYPES = ['link', 'video', 'presentation', 'document', 'other']

/** GET — study materials of the subjects this teacher teaches. */
export async function GET(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const lang = langParam(request.url)
    const rows = await prisma.learningMaterial.findMany({
      where: { classSubject: { teacherId: access.employee.id } },
      orderBy: { createdAt: 'desc' }, take: 200,
      include: { classSubject: { include: { class: { select: { name: true } }, subject: { select: { name: true } } } } },
    })
    return NextResponse.json({
      success: true,
      materials: rows.map(m => ({
        id: m.id, title: m.title, description: m.description, type: m.materialType, url: m.externalUrl,
        createdAt: m.createdAt.toISOString(), classSubjectId: m.classSubjectId,
        className: m.classSubject?.class.name ?? '', subject: pickText(m.classSubject?.subject.name, lang),
      })),
    })
  } catch (error) {
    console.error('[teacher/materials GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить материалы' }, { status: 500 })
  }
}

/** POST { classSubjectId, title, description?, type, url? } */
export async function POST(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const str = (key: string) => typeof body?.[key] === 'string' ? (body[key] as string).trim() : ''
    const classSubjectId = str('classSubjectId'), title = str('title').slice(0, 255), description = str('description').slice(0, 10000), url = str('url')
    const type = TYPES.includes(str('type')) ? str('type') : 'other'
    if (!classSubjectId || !title) return NextResponse.json({ success: false, message: 'Укажите класс и название материала' }, { status: 400 })
    if (!description && !url) return NextResponse.json({ success: false, message: 'Добавьте текст или ссылку' }, { status: 400 })
    if (url && (!/^https?:\/\/\S+$/i.test(url) || url.length > 2000)) {
      return NextResponse.json({ success: false, message: 'Ссылка должна начинаться с https://' }, { status: 400 })
    }
    const own = await prisma.classSubject.findFirst({ where: { id: classSubjectId, teacherId: access.employee.id }, select: { id: true } })
    if (!own) return NextResponse.json({ success: false, message: 'Этот класс или предмет вам не назначен' }, { status: 403 })
    const row = await prisma.learningMaterial.create({
      data: { classSubjectId, authorUserId: access.userId, title, description: description || null, materialType: type, externalUrl: url || null },
      select: { id: true },
    })
    return NextResponse.json({ success: true, id: row.id })
  } catch (error) {
    console.error('[teacher/materials POST]', error)
    return NextResponse.json({ success: false, message: 'Не удалось сохранить материал' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const id = new URL(request.url).searchParams.get('id') ?? ''
    const removed = await prisma.learningMaterial.deleteMany({ where: { id, classSubject: { teacherId: access.employee.id } } })
    if (removed.count !== 1) return NextResponse.json({ success: false, message: 'Материал не найден' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/materials DELETE]', error)
    return NextResponse.json({ success: false, message: 'Не удалось удалить материал' }, { status: 500 })
  }
}
