import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { WORK_TYPE, encodeFile, fileMime } from '@/lib/material-file'
import { MAX_REQUEST_BYTES, MAX_WORK_FILES, type WorkFile } from '@/lib/work-file-limits'

/**
 * Photos and files attached to homework: by the teacher to the assignment, by the student to
 * the answer. They live in learning_materials (the school has no file storage) with
 * materialType = 'homework'; title holds the owner key, description the file name.
 * The lists of study materials never include them.
 */
export const assignmentKey = (id: string) => `assignment:${id}`
export const submissionKey = (id: string) => `submission:${id}`

export async function listWorkFiles(keys: string[]): Promise<Map<string, WorkFile[]>> {
  const map = new Map<string, WorkFile[]>()
  if (keys.length === 0) return map
  // Never externalUrl here: it holds the whole file.
  const rows = await prisma.learningMaterial.findMany({
    where: { materialType: WORK_TYPE, title: { in: keys } }, orderBy: { createdAt: 'asc' },
    select: { id: true, title: true, description: true },
  })
  for (const r of rows) {
    const name = r.description ?? ''
    const file = { id: r.id, name, url: `/api/work-files/${r.id}`, image: !!fileMime(name)?.startsWith('image/') }
    map.set(r.title, [...(map.get(r.title) ?? []), file])
  }
  return map
}

type Encoded = { name: string; value: string }

/** Read and check the attached files of a form before anything is written. */
export async function readWorkFiles(form: FormData): Promise<{ files: Encoded[] } | { message: string }> {
  const raw = form.getAll('files').filter((f): f is File => f instanceof File && f.size > 0)
  if (raw.length > MAX_WORK_FILES) return { message: `Можно прикрепить не больше ${MAX_WORK_FILES} файлов` }
  if (raw.reduce((sum, f) => sum + f.size, 0) > MAX_REQUEST_BYTES) return { message: 'Файлы вместе больше 4 МБ. Прикрепите меньше файлов.' }
  const files: Encoded[] = []
  for (const f of raw) {
    const mime = fileMime(f.name)
    if (!mime) return { message: 'Такой файл не подходит. Можно фото, PDF, Word, PowerPoint, Excel, TXT и аудио.' }
    files.push({ name: f.name.slice(-120), value: encodeFile(f.name, mime, new Uint8Array(await f.arrayBuffer())) })
  }
  return { files }
}

/** Keep only the listed old files and add the new ones. False when there would be too many. */
export async function replaceWorkFiles(tx: Prisma.TransactionClient, input: { key: string; classSubjectId: string; authorUserId: string; files: Encoded[]; keep?: string[] }) {
  const own = { materialType: WORK_TYPE, title: input.key }
  await tx.learningMaterial.deleteMany({ where: { ...own, id: { notIn: input.keep ?? [] } } })
  if (input.files.length === 0) return true
  if (await tx.learningMaterial.count({ where: own }) + input.files.length > MAX_WORK_FILES) return false
  for (const f of input.files) {
    await tx.learningMaterial.create({
      data: { ...own, classSubjectId: input.classSubjectId, authorUserId: input.authorUserId, description: f.name, externalUrl: f.value }, select: { id: true },
    })
  }
  return true
}

/** The file content, only for the student who sent it, their teacher, or the class it was set to. */
export async function workFileFor(id: string, userId: string): Promise<string | null> {
  const row = await prisma.learningMaterial.findFirst({ where: { id, materialType: WORK_TYPE }, select: { title: true } })
  if (!row) return null
  const [kind, ownerId] = row.title.split(':')
  const teacher = { teacher: { userId, status: 'active' } }
  const allowed = kind === 'submission'
    ? await prisma.submission.findFirst({ where: { id: ownerId, OR: [{ student: { userId } }, { assignment: teacher }] }, select: { id: true } })
    : await prisma.assignment.findFirst({
      where: { id: ownerId, OR: [teacher, { isPublished: true, classSubject: { class: { classEnrollments: { some: { status: 'active', student: { userId } } } } } }] }, select: { id: true },
    })
  if (!allowed) return null
  return (await prisma.learningMaterial.findUnique({ where: { id }, select: { externalUrl: true } }))?.externalUrl ?? null
}
