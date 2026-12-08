import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
// GET - Load messages from student notes
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Find student by email in notes JSON field
    const student = await prisma.student.findFirst({
      where: { 
        notes: { contains: `"studentEmail":${JSON.stringify(session.user.email)}` }
      },
      select: { notes: true }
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
      subject: m.subject,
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
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      )
    }

    const { messageId } = await req.json()

    // Find student by email in notes JSON field
    const student = await prisma.student.findFirst({
      where: {
        notes: { contains: `"studentEmail":${JSON.stringify(session.user.email)}` }
      },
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
