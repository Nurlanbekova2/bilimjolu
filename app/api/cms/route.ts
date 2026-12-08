import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
/**
 * Public endpoint — returns published CmsPost items by type.
 * Usage: GET /api/cms?type=news|announcement|event
 * Only returns posts where publishedAt is set (not null).
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const postType = searchParams.get('type') ?? 'news'
    const limit    = Math.min(parseInt(searchParams.get('limit') ?? '20', 10), 50)

    const posts = await prisma.cmsPost.findMany({
      where: {
        postType,
        publishedAt: { not: null },
      },
      orderBy: [
        { isFeatured: 'desc' },
        { publishedAt: 'desc' },
      ],
      take: limit,
      select: {
        id: true,
        title: true,
        body: true,
        isFeatured: true,
        publishedAt: true,
        postType: true,
      },
    })

    return NextResponse.json({ success: true, posts })
  } catch (err) {
    console.error('[api/cms GET]', err)
    return NextResponse.json({ success: false, posts: [] }, { status: 500 })
  }
}
