import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const postType = searchParams.get('type') ?? 'announcement'
    const posts = await prisma.cmsPost.findMany({
      where: { postType },
      orderBy: { publishedAt: 'desc' },
      select: { 
        id: true, 
        title: true, 
        body: true, 
        isFeatured: true, 
        publishedAt: true, 
        postType: true,
        mediaFileId: true,
        mediaFile: {
          select: {
            id: true,
            storageKey: true,
            originalName: true
          }
        }
      },
    })
    return NextResponse.json({ success: true, posts })
  } catch (err) {
    console.error('[admin/announcements GET]', err)
    return NextResponse.json({ success: false, posts: [] }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { titleRu, bodyRu, isFeatured, postType, mediaFileId } = body as {
      titleRu: string; bodyRu?: string; isFeatured?: boolean; postType?: string; mediaFileId?: string
    }
    if (!titleRu) return NextResponse.json({ success: false, message: 'Заголовок обязателен' }, { status: 400 })
    const post = await prisma.cmsPost.create({
      data: {
        title: { ru: titleRu, ky: titleRu, en: titleRu },
        body: bodyRu ? { ru: bodyRu, ky: bodyRu, en: bodyRu } : undefined,
        isFeatured: isFeatured ?? false,
        postType: postType ?? 'announcement',
        mediaFileId: mediaFileId || undefined,
        publishedAt: new Date(),
      },
    })
    return NextResponse.json({ success: true, id: post.id })
  } catch (err) {
    console.error('[admin/announcements POST]', err)
    return NextResponse.json({ success: false, message: 'Ошибка при создании' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json() as Record<string, unknown>
    const { id, publishedAt, isFeatured, titleRu, bodyRu, mediaFileId } = body as {
      id: string; publishedAt?: string | null; isFeatured?: boolean; titleRu?: string; bodyRu?: string; mediaFileId?: string | null
    }
    if (!id) return NextResponse.json({ success: false }, { status: 400 })
    await prisma.cmsPost.update({
      where: { id },
      data: {
        ...(publishedAt !== undefined ? { publishedAt: publishedAt ? new Date(publishedAt) : null } : {}),
        ...(isFeatured !== undefined  ? { isFeatured } : {}),
        ...(titleRu ? { title: { ru: titleRu, ky: titleRu, en: titleRu } } : {}),
        ...(bodyRu  ? { body:  { ru: bodyRu,  ky: bodyRu,  en: bodyRu  } } : {}),
        ...(mediaFileId !== undefined ? { mediaFileId: mediaFileId || null } : {}),
      },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/announcements PUT]', err)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ success: false }, { status: 400 })
    await prisma.cmsPost.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/announcements DELETE]', err)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
