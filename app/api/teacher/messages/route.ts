import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { MESSAGE_EVENT } from '@/lib/school-messages'
import { requireActiveTeacher } from '@/lib/teacher-access'

export const dynamic = 'force-dynamic'

/** GET — messages from the administration. */
export async function GET() {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    const rows = await prisma.notification.findMany({
      where: { recipientUserId: access.userId, eventType: MESSAGE_EVENT }, orderBy: { createdAt: 'desc' }, take: 50,
      select: { id: true, title: true, message: true, isRead: true, createdAt: true },
    })
    return NextResponse.json({ success: true, messages: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) })
  } catch (error) {
    console.error('[teacher/messages GET]', error)
    return NextResponse.json({ success: false, message: 'Не удалось загрузить сообщения' }, { status: 500 })
  }
}

/** PATCH — the teacher has opened the list: everything is read. */
export async function PATCH() {
  try {
    const access = await requireActiveTeacher()
    if ('response' in access) return access.response
    await prisma.notification.updateMany({ where: { recipientUserId: access.userId, eventType: MESSAGE_EVENT, isRead: false }, data: { isRead: true, readAt: new Date() } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[teacher/messages PATCH]', error)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
