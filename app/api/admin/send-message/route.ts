import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { studentId, subject, message } = await req.json()

    if (!studentId || !subject || !message) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get student to update their notes with the message
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { notes: true }
    })

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      )
    }

    // Parse existing notes
    let notes: any = {}
    try {
      notes = JSON.parse(student.notes || '{}')
    } catch {}

    // Add message to messages array
    if (!notes.messages) {
      notes.messages = []
    }

    notes.messages.push({
      id: Date.now().toString(),
      subject,
      content: message,
      sentAt: new Date().toISOString(),
      read: false,
      from: 'admin'
    })

    // Keep only last 20 messages
    if (notes.messages.length > 20) {
      notes.messages = notes.messages.slice(-20)
    }

    // Update student notes
    await prisma.student.update({
      where: { id: studentId },
      data: { notes: JSON.stringify(notes) }
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/send-message POST]', err)
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    )
  }
}
