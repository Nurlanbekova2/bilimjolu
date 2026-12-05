import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/student/messages
 * Returns messages/notifications for the current student from admin
 * TODO: Implement proper message system with Conversation/ChatMessage models
 */
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true, notes: true }
    })

    if (!student) {
      return NextResponse.json({ success: false, message: 'Профиль ученика не найден' }, { status: 404 })
    }

    // Parse messages from notes
    let notes: any = {}
    try {
      notes = JSON.parse(student.notes || '{}')
    } catch {}

    const messages = (notes.messages || []).map((m: any) => ({
      id: m.id,
      subject: m.subject,
      content: m.content,
      sentAt: m.sentAt,
      isRead: m.read || false,
      priority: m.priority || 'normal',
      senderName: 'Администратор',
    }))

    return NextResponse.json({ 
      success: true, 
      messages
    })
  } catch (err) {
    console.error('[student/messages GET]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}

/**
 * PATCH /api/student/messages/:id/read
 * Mark a message as read
 * TODO: Implement when message system is ready
 */
export async function PATCH(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: 'Не авторизован' }, { status: 401 })
  }

  try {
    // TODO: Implement mark as read functionality
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[student/messages PATCH]', err)
    return NextResponse.json({ success: false, message: 'Ошибка сервера' }, { status: 500 })
  }
}
