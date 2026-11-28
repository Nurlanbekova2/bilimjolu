import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const conversations = await prisma.conversation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        participants: { select: { userId: true } },
        messages: { orderBy: { sentAt: 'desc' }, take: 1, select: { body: true } },
      },
      take: 100,
    })
    const result = conversations.map(c => ({
      id: c.id,
      title: c.subject ?? null,
      createdAt: c.createdAt,
      participantCount: c.participants.length,
      lastMessage: c.messages[0]?.body ?? null,
    }))
    return NextResponse.json({ success: true, conversations: result })
  } catch (err) {
    console.error('[admin/messages GET]', err)
    return NextResponse.json({ success: false, conversations: [] }, { status: 500 })
  }
}
