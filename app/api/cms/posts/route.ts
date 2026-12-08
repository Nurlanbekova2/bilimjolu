import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') // 'news', 'announcement', 'event'
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined

    const whereClause = {
      publishedAt: { not: null },
      ...(type ? { postType: type } : {}),
    }

    const posts = await prisma.cmsPost.findMany({
      where: whereClause,
      orderBy: [
        { isFeatured: 'desc' },
        { publishedAt: 'desc' }
      ],
      take: limit,
      select: {
        id: true,
        postType: true,
        title: true,
        body: true,
        isFeatured: true,
        publishedAt: true,
        mediaFile: {
          select: {
            id: true,
            storageKey: true,
            originalName: true,
          },
        },
      },
    })

    return NextResponse.json({ success: true, posts })
  } catch (error) {
    console.error('[cms/posts GET]', error)
    return NextResponse.json({ success: false, posts: [] }, { status: 500 })
  }
}
