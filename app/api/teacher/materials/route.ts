import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText } from '@/lib/content'
import { FILE_TYPE, MAX_FILE_BYTES, encodeFile, fileMime } from '@/lib/material-file'
import { materialLinks } from '@/lib/material-links'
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
      // Not externalUrl: for attached files it holds the whole file.
      select: { id: true, title: true, description: true, materialType: true, createdAt: true, classSubjectId: true, classSubject: { select: { class: { select: { name: true } }, subject: { select: { name: true } } } } },
    })
    const links = await materialLinks(rows)
    return NextResponse.json({
      success: true,
      materials: rows.map(m => ({
        id: m.id, title: m.title, description: m.description, type: m.materialType, url: links.get(m.id) ?? null,
        createdAt: m.createdAt.toISOString(), classSubjectId: m.classSubjectId,
        className: m.classSubject?.class.name ?? '', subject: pickText(m.classSubject?.subject.name, lang),
      })),
    })
  } catch (error) {
    console.error('[teacher/materials GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить материалы' }, { status: 500 })
  }
}

/** POST form data or JSON { classSubjectId, title, description?, type, url?, file? } */
export async function POST(request: NextRequest) {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const isForm = request.headers.get('content-type')?.startsWith('multipart/form-data')
    const body = (isForm
      ? await request.formData().then(form => Object.fromEntries(form)).catch(() => null)
      : await request.json().catch(() => null)) as Record<string, unknown> | null
    const file = body?.file instanceof File && body.file.size > 0 ? body.file : null
    const mime = file ? fileMime(file.name) : null
    if (file && !mime) return NextResponse.json({ success: false, message: 'Такой файл не подходит. Можно PDF, Word, PowerPoint, Excel, картинки, TXT и аудио.' }, { status: 400 })
    if (file && file.size > MAX_FILE_BYTES) return NextResponse.json({ success: false, message: 'Файл больше 4 МБ. Загрузите его на Google Диск и добавьте ссылку.' }, { status: 413 })
    const str = (key: string) => typeof body?.[key] === 'string' ? (body[key] as string).trim() : ''
    const classSubjectId = str('classSubjectId'), title = str('title').slice(0, 255), description = str('description').slice(0, 10000), url = str('url')
    const type = TYPES.includes(str('type')) ? str('type') : 'other'
    if (!classSubjectId || !title) return NextResponse.json({ success: false, message: 'Укажите класс и название материала' }, { status: 400 })
    if (!description && !url && !file) return NextResponse.json({ success: false, message: 'Добавьте файл, ссылку или текст' }, { status: 400 })
    if (url && (!/^https?:\/\/\S+$/i.test(url) || url.length > 2000)) {
      return NextResponse.json({ success: false, message: 'Ссылка должна начинаться с https://' }, { status: 400 })
    }
    const own = await prisma.classSubject.findFirst({ where: { id: classSubjectId, teacherId: access.employee.id }, select: { id: true } })
    if (!own) return NextResponse.json({ success: false, message: 'Этот класс или предмет вам не назначен' }, { status: 403 })
    const row = await prisma.learningMaterial.create({
      data: { classSubjectId, authorUserId: access.userId, title, description: description || null, ...(file && mime
        ? { materialType: FILE_TYPE, externalUrl: encodeFile(file.name, mime, new Uint8Array(await file.arrayBuffer())) }
        : { materialType: type, externalUrl: url || null }) },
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
