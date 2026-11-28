import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const roles = await prisma.role.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { userRoles: true } } },
    })
    return NextResponse.json({ success: true, roles })
  } catch (err) {
    console.error('[admin/roles GET]', err)
    return NextResponse.json({ success: false, roles: [] }, { status: 500 })
  }
}
