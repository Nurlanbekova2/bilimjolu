import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { hasStudentRole } from '@/lib/student'

export const dynamic = 'force-dynamic'
// GET - Load messages from student notes
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      )
    }
    if (!await hasStudentRole(session.user.id)) return NextResponse.json({ success: false, message: 'Доступ только для ученика' }, { status: 403 })

    // Find student by userId from session
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true, notes: true }
    })

    if (!student) {
      return NextResponse.json({ success: true, messages: [] })
    }

    // Parse notes to get messages
    let notes: any = {}
    try {
      notes = JSON.parse(student.notes || '{}')
    } catch {}

    const messages = (notes.messages || []).map((m: any) => ({
      id: m.id,
      subject: m.title || m.subject || 'Сообщение',
      content: m.content,
      sentAt: m.sentAt,
      isRead: m.read || false,
      from: m.from || 'admin'
    }))

    return NextResponse.json({ success: true, messages })
  } catch (err) {
    console.error('[student/messages GET]', err)
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}

// PATCH - Mark message as read
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      )
    }
    if (!await hasStudentRole(session.user.id)) return NextResponse.json({ success: false, message: 'Доступ только для ученика' }, { status: 403 })

    const { messageId } = await req.json()

    // Find student by userId
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
      select: { id: true, notes: true }
    })

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      )
    }

    // Parse notes
    let notes: any = {}
    try {
      notes = JSON.parse(student.notes || '{}')
    } catch {}

    // Mark message as read
    if (notes.messages) {
      notes.messages = notes.messages.map((m: any) => 
        m.id === messageId ? { ...m, read: true } : m
      )
    }

    // Update student notes
    await prisma.student.update({
      where: { id: student.id },
      data: { notes: JSON.stringify(notes) }
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[student/messages PATCH]', err)
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}
