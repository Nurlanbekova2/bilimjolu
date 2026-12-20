import { NextRequest, NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { ADMIN_AUTHOR_ID } from '@/lib/admin-author'
import { pickText } from '@/lib/content'
import { FILE_TYPE, MAX_FILE_BYTES, WORK_TYPE, decodeFile, encodeFile, fileMime } from '@/lib/material-file'

/**
 * Study materials for all three cabinets. classSubjectId = null means "for the whole school".
 * The director sees everything, a teacher and a student only what the two filters below allow.
 */
export const studentMaterials = (classId: string): Prisma.LearningMaterialWhereInput => ({
  OR: [{ classSubjectId: null }, { classSubject: { classId } }],
})
export const teacherMaterials = (employeeId: string, userId: string): Prisma.LearningMaterialWhereInput => ({
  OR: [
    { classSubjectId: null }, { authorUserId: userId },
    { classSubject: { OR: [{ teacherId: employeeId }, { class: { homeroomTeacherId: employeeId } }] } },
  ],
})

const TYPES = ['link', 'video', 'presentation', 'document', 'other']
export const WHOLE_SCHOOL = 'school'

/** Newest first. fileBase is where this cabinet downloads attached files from. */
export async function listMaterials(where: Prisma.LearningMaterialWhereInput, lang: string, fileBase = '/api/materials') {
  const rows = await prisma.learningMaterial.findMany({
    where: { AND: [{ materialType: { not: WORK_TYPE } }, where] }, orderBy: { createdAt: 'desc' }, take: 200,
    // Not externalUrl: for attached files it holds the whole file.
    select: {
      id: true, title: true, description: true, materialType: true, createdAt: true, authorUserId: true,
      classSubject: { select: { class: { select: { name: true } }, subject: { select: { name: true } } } },
      author: { select: { name: true, employee: { select: { firstName: true, lastName: true } } } },
    },
  })
  const linked = await prisma.learningMaterial.findMany({
    where: { id: { in: rows.filter(r => r.materialType !== FILE_TYPE).map(r => r.id) }, externalUrl: { startsWith: 'http' } },
    select: { id: true, externalUrl: true },
  })
  const links = new Map(linked.map(r => [r.id, r.externalUrl && /^https?:\/\//i.test(r.externalUrl) ? r.externalUrl : null]))
  return rows.map(m => ({
    id: m.id, title: m.title, description: m.description, type: m.materialType, createdAt: m.createdAt.toISOString(),
    url: m.materialType === FILE_TYPE ? `${fileBase}/${m.id}` : links.get(m.id) ?? null,
    wholeSchool: !m.classSubject, className: m.classSubject?.class.name ?? '', subject: pickText(m.classSubject?.subject.name, lang),
    byAdmin: m.authorUserId === ADMIN_AUTHOR_ID, authorUserId: m.authorUserId,
    author: m.author.employee ? `${m.author.employee.lastName} ${m.author.employee.firstName}` : m.author.name ?? '',
  }))
}

const fail = (message: string, status = 400) => NextResponse.json({ success: false, message }, { status })

/**
 * Save a material from form data or JSON { classSubjectId | 'school', title, description?, type, url?, file? }.
 * teacherId limits the classes to the teacher's own; the director may use any.
 */
export async function createMaterial(request: NextRequest, authorUserId: string, teacherId?: string) {
  const isForm = request.headers.get('content-type')?.startsWith('multipart/form-data')
  const body = (isForm
    ? await request.formData().then(form => Object.fromEntries(form)).catch(() => null)
    : await request.json().catch(() => null)) as Record<string, unknown> | null
  const str = (key: string) => typeof body?.[key] === 'string' ? (body[key] as string).trim() : ''
  const file = body?.file instanceof File && body.file.size > 0 ? body.file : null
  const mime = file ? fileMime(file.name) : null
  if (file && !mime) return fail('Такой файл не подходит. Можно PDF, Word, PowerPoint, Excel, картинки, TXT и аудио.')
  if (file && file.size > MAX_FILE_BYTES) return fail('Файл больше 4 МБ. Загрузите его на Google Диск и добавьте ссылку.', 413)

  const target = str('classSubjectId'), title = str('title').slice(0, 255), description = str('description').slice(0, 10000), url = str('url')
  if (!target || !title) return fail('Укажите, для кого материал, и его название')
  if (!description && !url && !file) return fail('Добавьте файл, ссылку или текст')
  if (url && (!/^https?:\/\/\S+$/i.test(url) || url.length > 2000)) return fail('Ссылка должна начинаться с https://')
  if (target !== WHOLE_SCHOOL) {
    const found = await prisma.classSubject.findFirst({ where: { id: target, ...(teacherId ? { teacherId } : {}) }, select: { id: true } })
    if (!found) return teacherId ? fail('Этот класс или предмет вам не назначен', 403) : fail('Класс или предмет не найден', 404)
  }
  const row = await prisma.learningMaterial.create({
    data: {
      classSubjectId: target === WHOLE_SCHOOL ? null : target, authorUserId, title, description: description || null,
      ...(file && mime
        ? { materialType: FILE_TYPE, externalUrl: encodeFile(file.name, mime, new Uint8Array(await file.arrayBuffer())) }
        : { materialType: url && TYPES.includes(str('type')) ? str('type') : 'other', externalUrl: url || null }),
    },
    select: { id: true },
  })
  return NextResponse.json({ success: true, id: row.id })
}

/** The attached file itself, if the filter allows this visitor to see the material. */
export async function materialFile(id: string, where: Prisma.LearningMaterialWhereInput) {
  const row = await prisma.learningMaterial.findFirst({ where: { AND: [{ id, materialType: FILE_TYPE }, where] }, select: { externalUrl: true } })
  return fileResponse(row?.externalUrl ?? null)
}

/** Send a stored file to the browser; pictures, PDF and audio open right there. */
export function fileResponse(stored: string | null) {
  const file = stored ? decodeFile(stored) : null
  if (!file) return fail('Файл не найден', 404)
  const inline = file.mime === 'application/pdf' || file.mime.startsWith('image/') || file.mime.startsWith('audio/')
  const name = encodeURIComponent(file.name).replace(/['()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
  return new NextResponse(new Uint8Array(file.bytes), {
    headers: {
      'Content-Type': file.mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store',
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${name}`,
    },
  })
}
