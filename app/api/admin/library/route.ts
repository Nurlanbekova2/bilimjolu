import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pickText, safeUrl } from '@/lib/content'

export const dynamic = 'force-dynamic'
function parseBook(b: Record<string, unknown>) {
  const int = (v: unknown) => {
    const n = Number(v)
    return v === '' || v == null || !Number.isFinite(n) ? null : Math.trunc(n)
  }
  const total = Math.max(0, int(b.totalCopies) ?? 0)
  const available = Math.min(total, Math.max(0, int(b.availableCopies) ?? total))
  return {
    title: String(b.title ?? '').trim().slice(0, 255),
    author: String(b.author ?? '').trim().slice(0, 255) || null,
    isbn: String(b.isbn ?? '').trim().slice(0, 32) || null,
    subjectId: typeof b.subjectId === 'string' && b.subjectId ? b.subjectId : null,
    description: String(b.description ?? '').trim().slice(0, 4000) || null,
    gradeLevel: int(b.gradeLevel),
    publishYear: int(b.publishYear),
    coverUrl: safeUrl(b.coverUrl),
    fileUrl: safeUrl(b.fileUrl),
    totalCopies: total,
    availableCopies: available,
    isPublished: b.isPublished !== false,
  }
}

/** GET — все книги (для админки) */
export async function GET() {
  try {
    const books = await prisma.libraryBook.findMany({
      orderBy: { createdAt: 'desc' },
      include: { subject: { select: { id: true, name: true } } },
    })
    return NextResponse.json({
      success: true,
      books: books.map((b) => ({
        ...b,
        subject: b.subject ? { id: b.subject.id, name: pickText(b.subject.name) } : null,
      })),
    })
  } catch (err) {
    console.error('[admin/library GET]', err)
    return NextResponse.json({ success: false, books: [] }, { status: 500 })
  }
}

/** POST — добавить книгу */
export async function POST(req: NextRequest) {
  try {
    const data = parseBook(await req.json())
    if (!data.title) return NextResponse.json({ success: false, message: 'Укажите название' }, { status: 400 })
    if (!data.fileUrl && data.totalCopies === 0) {
      return NextResponse.json(
        { success: false, message: 'Добавьте ссылку на электронную версию или укажите бумажные экземпляры' },
        { status: 400 }
      )
    }
    const book = await prisma.libraryBook.create({ data })
    return NextResponse.json({ success: true, id: book.id })
  } catch (err) {
    console.error('[admin/library POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при сохранении' }, { status: 500 })
  }
}

/** PUT { id, ...поля } — изменить книгу */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const id = typeof body.id === 'string' ? body.id : ''
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    const data = parseBook(body)
    if (!data.title) return NextResponse.json({ success: false, message: 'Укажите название' }, { status: 400 })
    await prisma.libraryBook.update({ where: { id }, data })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/library PUT]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при сохранении' }, { status: 500 })
  }
}

/** DELETE ?id= */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, message: 'ID обязателен' }, { status: 400 })
    const loans = await prisma.libraryLoan.count({ where: { bookId: id } })
    if (loans > 0) {
      await prisma.libraryBook.update({ where: { id }, data: { isPublished: false } })
      return NextResponse.json({ success: true, message: 'У книги есть история выдачи — она скрыта, а не удалена' })
    }
    await prisma.libraryBook.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/library DELETE]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении' }, { status: 500 })
  }
}
