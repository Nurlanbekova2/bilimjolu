import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/** GET — опубликованные книги библиотеки */
export async function GET() {
  try {
    const books = await prisma.libraryBook.findMany({
      where: { isPublished: true },
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true, title: true, author: true, description: true, gradeLevel: true, publishYear: true,
        coverUrl: true, fileUrl: true, totalCopies: true, availableCopies: true,
        subject: { select: { code: true, name: true } },
      },
    })
    return NextResponse.json({ success: true, books })
  } catch (err) {
    console.error('[library GET]', err)
    return NextResponse.json({ success: false, books: [] }, { status: 500 })
  }
}
