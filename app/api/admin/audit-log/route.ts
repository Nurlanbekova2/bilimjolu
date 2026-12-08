import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const entityType = searchParams.get('entityType')
    const action     = searchParams.get('action')
    const limit      = Math.min(parseInt(searchParams.get('limit') ?? '100'), 500)

    const logs = await prisma.auditLog.findMany({
      where: {
        ...(entityType ? { entityType } : {}),
        ...(action     ? { action: { contains: action, mode: 'insensitive' } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        actor: { select: { id: true, email: true, employee: { select: { firstName: true, lastName: true } } } },
      },
      take: limit,
    })

    const result = logs.map((l) => ({
      id: l.id,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      ipAddress: l.ipAddress,
      createdAt: l.createdAt,
      actor: l.actor
        ? {
            id: l.actor.id,
            email: l.actor.email,
            name: l.actor.employee
              ? `${l.actor.employee.lastName} ${l.actor.employee.firstName}`
              : (l.actor.email ?? 'Система'),
          }
        : { id: null, email: null, name: 'Система' },
    }))

    return NextResponse.json({ success: true, logs: result, total: result.length })
  } catch (err) {
    console.error('[admin/audit-log GET]', err)
    return NextResponse.json({ success: false, logs: [], total: 0 }, { status: 500 })
  }
}
